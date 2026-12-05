---
name: Hibi Japanese
description: A paper-and-ink worksheet for everyday Japanese translation practice.
colors:
  desk: "#f5f5f3"
  sheet: "#fdfdfc"
  annotation: "#f1f1ee"
  ink: "#232321"
  muted: "#585855"
  line: "#d3d3ce"
  field-line: "#84847c"
  soft: "#e7e7e2"
  gold: "#fac337"
  gold-hover: "#f0b62c"
  gold-edge: "#88641e"
  marker: "#fce9a9"
  focus: "#19665d"
  state: "#e2efeb"
  error: "#a13326"
  dialog-backdrop: "#23232199"
typography:
  display:
    fontFamily: '"Barlow Semi Condensed", "Avenir Next", "Segoe UI", system-ui, sans-serif'
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-.015em"
  prompt:
    fontFamily: '"Barlow Semi Condensed", "Avenir Next", "Segoe UI", system-ui, sans-serif'
    fontSize: "2.625rem"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-.015em"
  title:
    fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.18
  body:
    fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif'
    lineHeight: 1.55
  label:
    fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif'
    fontSize: ".875rem"
    fontWeight: 650
    lineHeight: 1.55
  action:
    fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif'
    fontSize: ".9375rem"
    fontWeight: 650
    lineHeight: 1.55
  japanese-editor:
    fontFamily: '"Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif'
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: "2rem"
  japanese-example:
    fontFamily: '"Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif'
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.65
rounded:
  square: "0"
spacing:
  gutter: "clamp(16px, 5vw, 72px)"
  sheet-inset: "clamp(20px, 4vw, 52px)"
  column-gap: "clamp(20px, 3vw, 44px)"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.square}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.gold-hover}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.square}"
    padding: "8px 14px"
  button-quiet-hover:
    backgroundColor: "{colors.soft}"
  translation-editor:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.japanese-editor}"
    rounded: "{rounded.square}"
    padding: "9px 14px"
    width: "100%"
  topbar:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  level-tag:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "2px 8px"
  review-tag:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "2px 8px"
  worksheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
  assessment:
    backgroundColor: "{colors.annotation}"
    textColor: "{colors.ink}"
  record-section:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
---

# Design System for Hibi Japanese

## Overview

**Creative North Star: "Paper-and-ink exercise sheet"**

Neutral paper and charcoal ink give the prompt and the learner’s Japanese the most space. Gold marks the primary action. Teal signals focus, the selected situation, and correct feedback. The color direction draws on Impeccable’s neutral paper, gold, and patina roles. [Impeccable](https://impeccable.style/)

The English prompt has the largest type. The ruled Japanese editor anchors the writing task, and assessment reads like an annotation on the same sheet. The situation index and learning path use the rhythm of printed rows.

**Key Characteristics:**

- Near-white paper, charcoal text, gold actions, and teal feedback.
- Condensed English prompts and a ruled area for Japanese writing.
- Square controls and thin lines that organize the work.

## Colors

### Accents

- **Gold** fills the primary action. **Gold hover** deepens the fill on hover and press. **Gold edge** outlines the action and marks the current navigation tab.
- **Marker** is the pale gold fill for review and revision labels and text selection.
- **Focus** is the dark teal used for keyboard focus, the caret, selection indicators, progress, and mastery messages. **State** supplies the lighter fill for selected situations and correct feedback.
- **Error** is the vermilion used for error text.

### Neutrals

- **Desk**, **sheet**, and **annotation** distinguish the page, the header and working surfaces, and the exercise metadata, feedback, and lesson bands.
- **Ink** carries prompts, translations, and controls. **Muted** carries context, counts, notes, and placeholder text.
- **Line** draws sheet edges and dividers. **Field line** outlines the editor, progress track, and outlined buttons. **Soft** supplies notebook ruling and neutral hover fills.
- **Dialog backdrop** dims the desk while a native dialog is open.

**The Marker Rule.** Give saturated gold to the current primary action. Use pale gold on labels for review and revision.

## Typography

Barlow Semi Condensed in semibold gives the English page title and prompt a printed hierarchy. Interface copy uses the Avenir Next stack, and Japanese writing and examples use the Hiragino Sans stack. The Latin Barlow subset is served locally with `font-display: swap`. The font file and SIL Open Font License 1.1 ship together. [Barlow font](public/barlow-semi-condensed-600.woff2) · [Barlow license](public/barlow-OFL.txt)

- **Page title and prompt** use the display face. The prompt has a reading measure of 28ch and wraps even when a word is long.
- **Section titles and body** use interface sans. Exercise context and feedback paragraphs are capped at 66ch and 68ch respectively.
- **Labels** use semibold or bold interface sans. Character counts and numeric progress use tabular numerals.
- **Japanese writing and examples** use the Japanese font stack and carry `lang="ja"`. The editor's 2rem line height matches its rule spacing.

## Layout

The header and main content align to a shared 1392px maximum shell with fluid side gutters. On wide screens, the worksheet takes the flexible column and the situation index and learning path occupy a 235–280px column. Progress uses two equal columns separated by a single rule.

At 800px and below, the worksheet and Progress sections stack. Practice settings sit side by side beneath the worksheet until 540px. At 540px and below, the header puts branding and Install app in the first row and navigation in the second. Settings stack, the page title drops to 1.875rem, the prompt drops to 2rem, and the lesson link sits below the objective. The shared sheet inset aligns prompt, answer, feedback, and lesson content.

## Elevation & Depth

**The Paper Rule.** Use the desk, sheet, and annotation fills with one-pixel rules to distinguish surfaces. A translucent ink backdrop separates a native dialog from the worksheet.

## Shapes

Use square corners on fields, buttons, sheet edges, tags, and dialogs. Carry the same right-angle geometry into the boxed brand mark and the small square that marks the selected situation. Divider lines support reading across rows and through the worksheet.

## Components

### Navigation

The paper header uses charcoal text and a dark gold underline for the current page. Use `aria-current="page"` for the current view. Keyboard focus uses a teal outline.

### Actions and focus

Primary buttons use a gold fill with a darker gold edge. Quiet actions use charcoal text. Both use a 44px minimum height. Give the fill to Check translation during writing and to the continuation action after an accepted answer while that answer remains current. The quiet continuation within an assessment has a stronger field border. Use a visible two-pixel focus outline with a four-pixel offset on light surfaces. In the situation list, inset the outline so it stays within the row.

### Worksheet and editor

The worksheet places an annotation band above the prompt and a matching band around the communication goal and Irodori lesson link. The editor is a full-width, vertically resizable writing area with a firm square border, label, and visible character count. Draw ruled lines inside the text area at the Japanese line height and darken the field border on hover and focus. A desk-colored fill signals read-only state.

### Situation index and status tags

Keep situation choices as full-width, ruled rows with a 44px minimum height. Show `aria-pressed` selection with a pale teal fill, heavier text, and a teal square at the end of the selected row. Use short rectangular labels for level, review, and assessment verdicts.

### Assessment and records

Insert the assessment in the sheet above the lesson citation and move focus to its heading after a review. Separate grammar and the Japanese reference with thin rules. The assessment fill settles over 220ms when the learner permits motion. Keep progress records as ruled rows and use native disclosure for recent attempts.

## Do's and Don'ts

- **Do** give the prompt and ruled editor the strongest visual hierarchy in Practice.
- **Do** keep the assessment, communication goal, and Irodori reference on the exercise sheet.
- **Do** put the complete writing flow before practice settings on narrow screens.
- **Do** pair color changes with text, an outline, or a visible state marker.
