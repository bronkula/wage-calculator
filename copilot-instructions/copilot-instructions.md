# CSS guidelines

## Don'ts

- Use inline styles
- Use BEM naming and repetitive prefixes
- Use hardcoded color values
- Use prefers-color-scheme for dark mode

## Dos

- Use nesting for all component-specific styles (e.g. .popover .breakdown-grid, not .popover-breakdown-grid)
- Use light-dark() function for colors
- Add general classes to App.css and specific component styles to their respective CSS files
