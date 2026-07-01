# Target Mode

**What it is**

Inspired by the **Inspect** function in Google DevTools, **Target Mode** is a skill that helps designers and developers point directly to the UI element they want to change, without having to explain it manually in words.
It also supports editing multiple items in one batch, which creates a strong productivity gain for professionals working with design or development through AI.

**What it solves**

It removes the friction of saying things like “change the blue button in the top-right corner” and replaces it with a precise selection flow. Instead of describing the interface and risking misunderstandings, you point to the target on screen and the item details are captured instantly to the clipboard. It also supports multiple selections, which makes UI adjustments faster, clearer, and far more reliable.

**How to use**

Press **Ctrl + Shift + H** to turn inspect mode on or off.

- **Single selection:** click one element to capture a single target.
- **Multi-selection:** hold **Ctrl** and click more elements to capture multiple targets.
Once the item or items are selected, the precise information is captured directly to the clipboard, ready to be pasted into the prompt window so you can request the change immediately.

**How to install**

 There are two simple ways:

1. **Install directly from the GitHub repository.** Point your AI agent to the repo [brunoces11/Target-Mode](https://github.com/brunoces11/Target-Mode) and ask it to install the skill in your project.
2. **Download the skill to a local folder your AI agent can access.** Then point the agent to that folder path and ask it to install the skill from there.

**Non-invasive**

It is designed to be lightweight and easy to install. The Target Mode logic lives outside the main app, for example in `components/target-mode/TargetMode.tsx`, and the app only gets a minimal hook in its loading header to turn it on. The skill also includes its own uninstall flow, so removing it is just as easy: ask the AI to uninstall the skill and it handles the rest.

**Practical example**

Use it on this published URL: [hud.prompt-master.org](https://hud.prompt-master.org)

**How to test**

1. Open the URL.
2. Press **Ctrl + Shift + H** to activate Target Mode.
3. Select one or more items, using **Ctrl** for multiple selection.

Once selected, the precise information for the chosen item(s) is already in the clipboard. Paste it into the prompt input and the AI will know exactly which element(s) to edit, enabling precise batch editing.
