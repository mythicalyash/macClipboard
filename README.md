# MacClipboard

I made this project because I was so used to having a clipboard history manager on Windows (the native `Win+V` shortcut). Since macOS doesn't have one built-in, I built this to get that same experience on Mac. You can open it instantly from anywhere with `Cmd+Shift+V`.

It's built with Electron and web technologies, but heavily customized to look and feel exactly like a native macOS translucent panel.

### Screenshots

![Empty State](./assets/empty_state.png)
![Clipboard History 1](./assets/history_1.png)
![Clipboard History 2](./assets/history_2.png)

## Features

*   **Native macOS Aesthetics**: Uses Electron's native `vibrancy` and `visualEffectState` to create a stunning, frosted-glass interface that flawlessly matches macOS's light and dark modes. Colors and opacities are fine-tuned to Apple's system guidelines (e.g., `#1d1d1f` labels, `systemGray` pins).
*   **Text & Image Support**: Captures both text snippets and images from your clipboard automatically.
*   **Pinning**: Pin important items to the top of your history so you never lose them. Pinned items feature a subtle, native-feeling macOS `systemGray` indicator.
*   **Global Shortcut**: Quickly summon the clipboard manager from anywhere using `Cmd+Shift+V` (or `Ctrl+Shift+V`).
*   **Instant Copy**: Click any item in the history to instantly copy it back to your active clipboard.
*   **Clear History**: Easily clear your unpinned clipboard history with a single click.

## Tech Stack

*   **Electron**: Powers the desktop application and provides access to native macOS APIs (like the clipboard and window vibrancy).
*   **Vite**: Fast and lean build tool and development server.
*   **Vanilla HTML/CSS/JS**: The frontend is built without heavy frameworks to keep the application incredibly lightweight and fast. The CSS uses modern techniques and `prefers-color-scheme` to handle light/dark modes efficiently without Javascript overhead.

## Getting Started

### Prerequisites

*   Node.js (v16 or higher recommended)
*   npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/macClipboard.git
    cd macClipboard
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running Locally

To start the application in development mode with hot-reloading:

```bash
npm run start
```

### Building for Production

To package the application for distribution:

```bash
npm run make
```

This will generate the distributable files in the `out/` directory.

## Design Details

Great care was taken to ensure MacClipboard feels like a native part of macOS:
*   **Vibrancy**: The app relies on the OS compositor for the blur effect (`vibrancy: 'popover'`), rather than using CSS `backdrop-filter`, ensuring performance and a true native look.
*   **Adaptive Colors**: The UI seamlessly transitions between light and dark modes, adjusting tint overlays, shadow depths, and typography colors to match macOS system defaults.

## License

MIT License
