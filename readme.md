# Target Mode

**What it is**

Inspired by the **Inspect** function in Google DevTools, **Target Mode** is a skill that helps designers and developers point directly to the interface element they want to modify, without having to describe it manually in words.
It also allows multiple items to be edited in a single batch, creating a strong productivity boost for professionals who work with design or development using AI.

**Differential**

Some development platforms offer a similar feature, but none allow selecting multiple groups of objects and applying specific adjustments to each group, enabling batch editing and drastically reducing the time spent editing projects.

**What it solves**

It removes the effort of explaining things like “change the blue button in the top-right corner” and replaces it with a precise selection flow. Instead of describing the interface and risking mistakes, you point to the target on screen and the item data is captured instantly to the clipboard. It also supports multiple items, making UI adjustments faster, clearer, and more reliable.

**How to use**

Press **Ctrl + Shift + H** to turn inspect mode on or off. While it is active, press **Esc** to disable it.

- **Single selection:** click an element to capture one target.
- **Multi-selection:** hold **Ctrl** and click more elements to capture multiple targets.
Once the selected item or items are captured, the precise information is sent directly to the clipboard. Just paste it into the prompt window and ask for the change.

**How to install**

There are two simple paths:

1. **Install directly from the GitHub repository.** Point your AI agent to the repository [brunoces11/Target-Mode](https://github.com/brunoces11/Target-Mode) and ask it to install the skill in the project.
2. **Download the skill to a local folder accessible to the AI agent.** Then point to that folder path and ask the agent to install the skill from there.

**Non-invasive**

It was designed to be lightweight and easy to install. All of the Target Mode logic stays outside the main app, for example in `components/target-mode/TargetMode.tsx`, and the app receives only a minimal hook in the loading header to activate it. The skill itself includes an uninstall flow, so removing it is as easy as asking the AI to uninstall the skill.

**Practical example**

Use this published URL: [target-mode.prompt-master.org](https://target-mode.prompt-master.org)
1. Press **Ctrl + Shift + H** to activate Target Mode. Press **Esc** to turn it off.
2. Select one or more items, using **Ctrl** for multiple items.
3. Now see that the precise references to all the items have been selected and copied to the clipboard.

Once that is done, the precise information for the pointed items will already be in the clipboard. Paste it into the prompt input and the AI will know exactly which element or elements to edit, enabling precise batch editing.
