(function installTargetMode() {
  if (window.__targetModeInstalled) return;
  window.__targetModeInstalled = true;

  var enabled = false;
  var layer = null;
  var hoverBox = null;
  var hoverLabel = null;
  var badge = null;
  var hoverTarget = null;
  var suppressClickUntil = 0;
  var selectedItems = [];
  var selectedElements = [];
  var selectedBoxes = [];

  var TARGET_MODE_ROOT_ATTR = "data-target-mode-root";
  var TARGET_MODE_IGNORE_ATTR = "data-target-mode-ignore";
  var TARGET_MODE_SCOPE_ATTR = "data-target-mode-scope";
  var DATA_INSPECT_PATH = "data-inspect-path";
  var DATA_INSPECT_LABEL = "data-inspect-label";
  var DATA_INSPECT_ELEMENT = "data-inspect-element";
  var DATA_INSPECT_DESCRIPTION = "data-inspect-description";
  var DATA_INSPECT_ASSOCIATED_TEXT = "data-inspect-associated-text";
  var DATA_DESIGN_SYSTEM = "data-design-system";
  var DATA_WEB_CONTAINER = "data-web-container";
  var DATA_UI_CONTAINER = "data-ui-container";
  var DATA_DS = "data-ds";
  var MIN_USEFUL_RECT_SIZE = 4;
  var MAX_LABEL_WIDTH = 320;
  var INTERACTIVE_SELECTOR = [
    "button",
    "a[href]",
    "input",
    "textarea",
    "select",
    "summary",
    '[role="button"]',
    '[role="link"]',
    '[role="menuitem"]',
    '[role="option"]',
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");
  var SVG_INTERNAL_TAGS = {
    circle: true,
    clippath: true,
    defs: true,
    ellipse: true,
    g: true,
    line: true,
    mask: true,
    path: true,
    polygon: true,
    polyline: true,
    rect: true,
    symbol: true,
    text: true,
    use: true,
  };

  function normalizeText(value) {
    return (value || "").replace(/\s+/g, " ").trim();
  }

  function getActiveDomLanguage() {
    return normalizeText(document.documentElement.lang);
  }

  function withLanguageContext(targetPath, activeLanguage) {
    if (!activeLanguage) return targetPath;

    var languageSegment = "language:'" + activeLanguage + "'";

    if (targetPath === languageSegment || targetPath.indexOf(languageSegment + " > ") === 0) {
      return targetPath;
    }

    return languageSegment + " > " + targetPath;
  }

  function quoteClipboardValue(value) {
    return value.replace(/"/g, "'");
  }

  function slugifyLabel(value) {
    return normalizeText(value)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72);
  }

  function getDomTarget(element) {
    return element.tagName.toLowerCase();
  }

  function normalizeTarget(node) {
    if (!node) return null;
    if (node.closest("[" + TARGET_MODE_IGNORE_ATTR + "]")) return null;
    return getPrimaryInspectTarget(node);
  }

  function getPointTarget(clientX, clientY) {
    var topElement = document.elementFromPoint(clientX, clientY);
    return normalizeTarget(topElement ? getSmallestElementAtPoint(topElement, clientX, clientY) : null);
  }

  function getEventTarget(target) {
    if (target instanceof Element) return normalizeTarget(target);
    if (target instanceof Text && target.parentElement) return normalizeTarget(target.parentElement);
    return null;
  }

  function getPrimaryInspectTarget(element) {
    var tag = getDomTarget(element);
    var svgElement = tag === "svg" ? element : element.closest("svg");
    var isSvgInternalNode = SVG_INTERNAL_TAGS[tag] && !!svgElement;

    if (!isSvgInternalNode && tag !== "svg") return element;

    var interactiveAncestor = element.closest(INTERACTIVE_SELECTOR);
    if (interactiveAncestor && svgElement && interactiveAncestor.contains(svgElement)) {
      return interactiveAncestor;
    }

    return svgElement || element;
  }

  function getSmallestElementAtPoint(element, clientX, clientY) {
    var best = element;
    var children = Array.from(element.children);

    children.forEach(function (child) {
      if (child.closest("[" + TARGET_MODE_IGNORE_ATTR + "]")) return;

      var rect = child.getBoundingClientRect();
      var containsPoint =
        rect.width >= MIN_USEFUL_RECT_SIZE &&
        rect.height >= MIN_USEFUL_RECT_SIZE &&
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (containsPoint) {
        best = getSmallestElementAtPoint(child, clientX, clientY);
      }
    });

    return best;
  }

  function getClosestAttribute(element, attribute) {
    var closest = element.closest("[" + attribute + "]");
    return closest ? closest.getAttribute(attribute) || "" : "";
  }

  function getClosestOptionalAttribute(element, attribute) {
    return normalizeText(getClosestAttribute(element, attribute));
  }

  function getClosestAttributeFromList(element, attributes) {
    for (var index = 0; index < attributes.length; index += 1) {
      var value = getClosestOptionalAttribute(element, attributes[index]);
      if (value) return value;
    }

    return "";
  }

  function getUsefulBoxElement(element) {
    var current = element;

    while (current && current !== document.documentElement) {
      var rect = current.getBoundingClientRect();
      if (rect.width >= MIN_USEFUL_RECT_SIZE && rect.height >= MIN_USEFUL_RECT_SIZE) {
        return current;
      }

      current = current.parentElement;
    }

    return element;
  }

  function getReadableText(element) {
    var text = normalizeText(element.textContent);
    if (!text || text.length > 64) return "";
    if (text.split(" ").length > 8) return "";
    return text;
  }

  function getElementLabel(element) {
    var inputElement = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element : null;
    var imageElement = element instanceof HTMLImageElement ? element : null;
    var label =
      element.getAttribute(DATA_INSPECT_LABEL) ||
      element.getAttribute("aria-label") ||
      element.getAttribute("data-tooltip") ||
      element.getAttribute("title") ||
      (imageElement ? imageElement.alt : "") ||
      (inputElement ? inputElement.placeholder : "") ||
      (inputElement ? inputElement.name : "") ||
      getReadableText(element);

    return normalizeText(label);
  }

  function getExplicitElementId(element) {
    var explicit =
      element.getAttribute(DATA_INSPECT_ELEMENT) ||
      element.getAttribute("data-target-mode-id") ||
      element.getAttribute("data-dev-element-id") ||
      element.getAttribute("data-testid") ||
      element.getAttribute("data-test-id") ||
      element.getAttribute("data-cy") ||
      element.getAttribute("data-dev-element") ||
      element.id;

    return slugifyLabel(explicit || "");
  }

  function getElementKind(element) {
    var tag = getDomTarget(element);
    var role = element.getAttribute("role");

    if (tag === "button" || role === "button") return "button";
    if (tag === "a" || role === "link") return "link";
    if (tag === "input") return "input";
    if (tag === "textarea") return "textarea";
    if (tag === "select") return "select";
    if (tag === "img") return "image";
    if (tag === "svg" || tag === "path" || tag === "p-icon") return "icon";
    if (tag === "td" || tag === "th") return "cell";
    if (tag === "tr") return "row";
    if (/^h[1-6]$/.test(tag)) return "heading";
    if (tag === "label" || tag === "span") return "label";
    return "";
  }

  function withElementKind(label, element) {
    var slug = slugifyLabel(label);
    var kind = getElementKind(element);

    if (!slug) return "";
    if (!kind || slug.slice(-kind.length - 1) === "-" + kind || slug === kind) return slug;

    return slug + "-" + kind;
  }

  function getSemanticScope(element) {
    return element.closest("[" + TARGET_MODE_SCOPE_ATTR + '], [data-dev-inspectable="true"]');
  }

  function getSemanticElementId(target) {
    var semanticScope = getSemanticScope(target);
    var current = target;

    while (current && current !== document.documentElement) {
      var explicitElementId = getExplicitElementId(current);
      if (explicitElementId) return explicitElementId;

      var label = getElementLabel(current);
      var labeledElementId = withElementKind(label, current);
      if (labeledElementId) return labeledElementId;

      if (current === semanticScope) break;
      current = current.parentElement;
    }

    return getDomTarget(target);
  }

  function getTargetPathSegment(target) {
    return "final-target:'" + getFinalTarget(target) + "'";
  }

  function getFinalTarget(target) {
    var kind = getElementKind(target);
    var elementId = getSemanticElementId(target);
    return kind ? kind + ":" + elementId : elementId;
  }

  function getStructuredTargetPath(target) {
    var page = getClosestAttributeFromList(target, ["data-target-mode-page", "data-dev-page"]);
    var section = getClosestAttributeFromList(target, ["data-target-mode-section", "data-dev-section"]);
    var component = getClosestAttributeFromList(target, ["data-target-mode-component", "data-dev-component"]);

    if (!page && !section && !component) return "";

    return [
      page ? "page:" + page : "",
      section ? "section:" + section : "",
      component ? "component:" + component : "",
      getTargetPathSegment(target),
    ].filter(Boolean).join(" > ");
  }

  function getElementName(element) {
    var label = getElementLabel(element);
    if (label) return label;

    if (element.id) return "#" + element.id;

    var testId =
      element.getAttribute("data-testid") ||
      element.getAttribute("data-test-id") ||
      element.getAttribute("data-cy");
    if (testId) return "[" + testId + "]";

    var className = typeof element.className === "string" ? element.className : element.getAttribute("class") || "";
    var usefulClass = className.split(/\s+/).find(function (part) {
      return part && !/^(active|selected|disabled|loading|open|closed)$/i.test(part);
    });

    return usefulClass ? getDomTarget(element) + "." + usefulClass : getDomTarget(element);
  }

  function getTargetPath(element, activeLanguage) {
    activeLanguage = activeLanguage === undefined ? getActiveDomLanguage() : activeLanguage;
    var explicitPath = normalizeText(element.getAttribute(DATA_INSPECT_PATH) || getClosestAttribute(element, DATA_INSPECT_PATH));
    if (explicitPath) return withLanguageContext(explicitPath, activeLanguage);

    var structuredPath = getStructuredTargetPath(element);
    if (structuredPath) return withLanguageContext(structuredPath, activeLanguage);

    var segments = [];
    var current = element.parentElement;

    while (current && current !== document.body && current !== document.documentElement) {
      if (current.hasAttribute(TARGET_MODE_ROOT_ATTR) || current.hasAttribute(TARGET_MODE_IGNORE_ATTR)) break;

      segments.unshift(getElementName(current));
      if (current.hasAttribute(TARGET_MODE_SCOPE_ATTR)) break;

      current = current.parentElement;
    }

    return withLanguageContext(segments.concat([getTargetPathSegment(element)]).filter(Boolean).join(" > "), activeLanguage);
  }

  function getAssociatedVisibleText(target) {
    var explicitText = getClosestOptionalAttribute(target, DATA_INSPECT_ASSOCIATED_TEXT);
    if (explicitText) return explicitText;

    var ownText = getReadableText(target);
    if (ownText) return ownText;

    return "";
  }

  function getOverrideInstruction(target) {
    var designSystem =
      getClosestOptionalAttribute(target, DATA_DESIGN_SYSTEM) ||
      getClosestOptionalAttribute(target, DATA_WEB_CONTAINER) ||
      getClosestOptionalAttribute(target, DATA_UI_CONTAINER) ||
      getClosestOptionalAttribute(target, DATA_DS);

    if (!designSystem) return "";

    return "When the pointed target is clearly within a design system or web container, use OVERRIDE/OVERHIDE instructions so only the UNICA E EXCLUSIVAMENTE selected exact target is modified, and nothing else. Context: " + designSystem;
  }

  function getSemanticDescription(target) {
    var explicitDescription = getClosestOptionalAttribute(target, DATA_INSPECT_DESCRIPTION);
    if (explicitDescription) return explicitDescription;

    var label = getElementLabel(target);
    var associatedText = getAssociatedVisibleText(target);
    if (!label || label === associatedText) return "";

    return label;
  }

  function getTechnicalElement(element) {
    var parts = [getDomTarget(element)];
    var testId =
      element.getAttribute("data-testid") ||
      element.getAttribute("data-test-id") ||
      element.getAttribute("data-cy");
    var role = element.getAttribute("role");
    var className = typeof element.className === "string" ? element.className : element.getAttribute("class") || "";

    if (element.id) parts.push("#" + element.id);
    if (testId) parts.push('[data-testid="' + testId + '"]');
    if (role) parts.push('[role="' + role + '"]');
    className.split(/\s+/).filter(Boolean).slice(0, 3).forEach(function (part) {
      parts.push("." + part);
    });

    return parts.join("");
  }

  function getOverlayLabel(element) {
    return getSemanticElementId(element) + " | " + getDomTarget(element);
  }

  function createItem(element) {
    var activeLanguage = getActiveDomLanguage();
    var visibleText = getAssociatedVisibleText(element);
    var semanticDescription = getSemanticDescription(element);
    var overrideInstruction = getOverrideInstruction(element);
    var item = {
      targetPath: getTargetPath(element, activeLanguage),
      exactTarget: getFinalTarget(element),
      technicalElement: getTechnicalElement(element),
    };

    if (activeLanguage) item.activeLanguage = activeLanguage;
    if (visibleText) item.visibleText = visibleText;
    if (semanticDescription) item.semanticDescription = semanticDescription;
    if (overrideInstruction) item.overrideInstruction = overrideInstruction;

    return item;
  }

  function createBox(element) {
    var visualElement = getUsefulBoxElement(element);
    var rect = visualElement.getBoundingClientRect();

    if (rect.width < MIN_USEFUL_RECT_SIZE || rect.height < MIN_USEFUL_RECT_SIZE) return null;

    var targetPath = getTargetPath(element);
    var visibleText = getAssociatedVisibleText(element);
    var labelTop = rect.top > 31 ? rect.top - 29 : rect.bottom + 7;
    var labelLeft = Math.min(Math.max(rect.left, 8), Math.max(8, window.innerWidth - MAX_LABEL_WIDTH - 8));

    return {
      key: targetPath + "::" + visibleText + "::" + Math.round(rect.top) + "::" + Math.round(rect.left),
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      labelTop: labelTop,
      labelLeft: labelLeft,
      label: getOverlayLabel(element),
    };
  }

  function formatSingle(item, index) {
    var fields = [
      'The Item ' + index + ' pointed to by the user uses exactly the hierarchical targetPath: "' + quoteClipboardValue(item.targetPath) + '"',
      'the exact final target to modify UNICA E EXCLUSIVAMENTE is "' + quoteClipboardValue(item.exactTarget) + '"',
      'the actual technical element clicked is "' + quoteClipboardValue(item.technicalElement) + '"',
    ];

    if (item.visibleText) fields.push('the visible text associated with the exact target is "' + quoteClipboardValue(item.visibleText) + '"');
    if (item.semanticDescription) fields.push('the semantic description of the target is "' + quoteClipboardValue(item.semanticDescription) + '"');
    if (item.overrideInstruction) fields.push('the override instruction is "' + quoteClipboardValue(item.overrideInstruction) + '"');
    if (item.activeLanguage) fields.push('the selected element belongs to the CSS for the active language "' + quoteClipboardValue(item.activeLanguage) + '"');

    return fields.join("; ") + ".";
  }

  function formatClipboard(items) {
    var body = items.length === 1 ? formatSingle(items[0], 1) : [
      "The user pointed to multiple objects. Each item has its own hierarchical targetPath and exact final target; edit UNICA E EXCLUSIVAMENTE the exact final target of each item.",
    ].concat(items.map(function (item, index) {
      return formatSingle(item, index + 1);
    })).join("\n\n");

    return '"""' + body + '""".';
  }

  function copyTargets(items) {
    var text = formatClipboard(items);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return copyTargetsFallback(text);
      });
    }

    return copyTargetsFallback(text);
  }

  function copyTargetsFallback(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    return Promise.resolve();
  }

  function removeSelectedBoxNodes() {
    if (!layer) return;
    layer.querySelectorAll(".target-mode-selected-box, .target-mode-selected-label").forEach(function (node) {
      node.remove();
    });
  }

  function renderBoxes() {
    if (!layer) return;

    removeSelectedBoxNodes();
    selectedBoxes.forEach(function (box) {
      var boxNode = document.createElement("div");
      boxNode.className = "target-mode-selected-box";
      boxNode.style.top = box.top + "px";
      boxNode.style.left = box.left + "px";
      boxNode.style.width = box.width + "px";
      boxNode.style.height = box.height + "px";

      var labelNode = document.createElement("div");
      labelNode.className = "target-mode-selected-label";
      labelNode.style.top = box.labelTop + "px";
      labelNode.style.left = box.labelLeft + "px";
      labelNode.textContent = box.label;

      layer.insertBefore(boxNode, hoverBox);
      layer.insertBefore(labelNode, hoverBox);
    });
  }

  function refreshSelectedBoxes() {
    selectedElements = selectedElements.filter(function (element) {
      return document.contains(element);
    });
    selectedBoxes = selectedElements.map(createBox).filter(Boolean);
    renderBoxes();
    return selectedBoxes;
  }

  function setBadge(text) {
    if (badge) badge.textContent = text;
  }

  function hideHoverBox() {
    if (hoverBox) hoverBox.style.display = "none";
    if (hoverLabel) hoverLabel.style.display = "none";
  }

  function isSelectedBox(box) {
    return selectedBoxes.some(function (selectedBox) {
      return selectedBox.key === box.key;
    });
  }

  function updateHoverFromTarget(target) {
    hoverTarget = target;

    if (!target || !hoverBox || !hoverLabel) {
      hideHoverBox();
      return;
    }

    var box = createBox(target);
    if (!box || isSelectedBox(box)) {
      hideHoverBox();
      return;
    }

    hoverBox.style.display = "block";
    hoverBox.style.top = box.top + "px";
    hoverBox.style.left = box.left + "px";
    hoverBox.style.width = box.width + "px";
    hoverBox.style.height = box.height + "px";

    hoverLabel.style.display = "block";
    hoverLabel.style.top = box.labelTop + "px";
    hoverLabel.style.left = box.labelLeft + "px";
    hoverLabel.textContent = box.label;
  }

  function stopTargetModeEvent(event, preventDefault) {
    if (preventDefault !== false) event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
  }

  function inspectTarget(target, appendSelection) {
    if (!target || target === document.documentElement || target === document.body) return;

    var targetBox = createBox(target);
    if (!targetBox) return;

    if (appendSelection) {
      selectedElements = selectedElements.filter(function (entry) {
        var entryBox = createBox(entry);
        return entryBox && entryBox.key !== targetBox.key;
      }).concat(target);
    } else {
      selectedElements = [target];
    }

    refreshSelectedBoxes();
    selectedItems = selectedElements.map(createItem);
    updateHoverFromTarget(target);

    copyTargets(selectedItems)
      .then(function () {
        setBadge("Copied " + selectedItems.length + " target" + (selectedItems.length === 1 ? "" : "s"));
      })
      .catch(function () {
        setBadge("Copy failed");
      });
  }

  function enable() {
    enabled = true;
    selectedItems = [];
    selectedElements = [];
    selectedBoxes = [];
    hoverTarget = null;
    document.body.classList.add("target-mode-enabled");

    layer = document.createElement("div");
    layer.className = "target-mode-layer";
    layer.setAttribute(TARGET_MODE_ROOT_ATTR, "");
    layer.setAttribute(TARGET_MODE_IGNORE_ATTR, "");

    hoverBox = document.createElement("div");
    hoverBox.className = "target-mode-box";
    hoverBox.style.display = "none";

    hoverLabel = document.createElement("div");
    hoverLabel.className = "target-mode-label";
    hoverLabel.style.display = "none";

    badge = document.createElement("div");
    badge.className = "target-mode-badge";
    badge.textContent = "Target mode active";

    layer.appendChild(hoverBox);
    layer.appendChild(hoverLabel);
    layer.appendChild(badge);
    document.body.appendChild(layer);

    window.addEventListener("pointermove", onPointerMove, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("mousedown", onBlockedMouseEvent, true);
    window.addEventListener("mouseup", onBlockedMouseEvent, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("dblclick", onBlockedMouseEvent, true);
    window.addEventListener("auxclick", onBlockedMouseEvent, true);
    window.addEventListener("contextmenu", onBlockedMouseEvent, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize, true);
  }

  function disable() {
    enabled = false;
    selectedItems = [];
    selectedElements = [];
    selectedBoxes = [];
    hoverTarget = null;
    document.body.classList.remove("target-mode-enabled");
    window.removeEventListener("pointermove", onPointerMove, true);
    window.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("mousedown", onBlockedMouseEvent, true);
    window.removeEventListener("mouseup", onBlockedMouseEvent, true);
    window.removeEventListener("click", onClick, true);
    window.removeEventListener("dblclick", onBlockedMouseEvent, true);
    window.removeEventListener("auxclick", onBlockedMouseEvent, true);
    window.removeEventListener("contextmenu", onBlockedMouseEvent, true);
    window.removeEventListener("scroll", onScrollOrResize, true);
    window.removeEventListener("resize", onScrollOrResize, true);
    if (layer) layer.remove();
    layer = null;
    hoverBox = null;
    hoverLabel = null;
    badge = null;
  }

  function onPointerMove(event) {
    updateHoverFromTarget(getPointTarget(event.clientX, event.clientY));
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;

    stopTargetModeEvent(event);
    suppressClickUntil = performance.now() + 650;
    inspectTarget(getPointTarget(event.clientX, event.clientY) || getEventTarget(event.target), event.ctrlKey || event.metaKey);
  }

  function onBlockedMouseEvent(event) {
    stopTargetModeEvent(event);
  }

  function onClick(event) {
    stopTargetModeEvent(event);

    if (performance.now() < suppressClickUntil) return;
    inspectTarget(getPointTarget(event.clientX, event.clientY) || getEventTarget(event.target), event.ctrlKey || event.metaKey);
  }

  function onScrollOrResize() {
    updateHoverFromTarget(hoverTarget);
    refreshSelectedBoxes();
  }

  window.addEventListener("keydown", function (event) {
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "h" && !event.repeat) {
      event.preventDefault();
      if (enabled) disable();
      else enable();
    }
  });
})();
