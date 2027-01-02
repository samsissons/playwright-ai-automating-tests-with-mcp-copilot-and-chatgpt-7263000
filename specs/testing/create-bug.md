# BuggyBoard Create Bug E2E Test Plan

## Application Overview

Plan for Playwright end-to-end coverage of creating a bug in BuggyBoard, based on the create-bug feature specification and live browser exploration. The authenticated board's New Bug button opens a dialog with Title, Severity, Owner, and Description fields plus Save and Cancel buttons. Exploration confirmed Severity defaults to MID with HIGH/MID/LOW options, Owner defaults to the logged-in user, invalid blank submission keeps the dialog open and reports required Title and Description, and Cancel and Escape close it.

## Test Scenarios

### 1. Create bug

**Seed:** `tests/seed.spec.ts`

#### 1.1. should open the create bug dialog with defaults and required controls

**File:** `tests/create-bug/create-bug-modal.spec.ts`

**Steps:**
  1. Start from the authenticated board and click New Bug.
    - expect: A dialog named Create bug is visible.
  2. Inspect the Title, Severity, Owner, and Description controls and the Save and Cancel buttons.
    - expect: All four fields and both actions are available.
    - expect: Severity is a dropdown with HIGH, MID, and LOW options, and MID is selected by default.
    - expect: Owner is prefilled with the logged-in user's username.

#### 1.2. should create and display a bug with the entered values

**File:** `tests/create-bug/create-bug-save.spec.ts`

**Steps:**
  1. Open New Bug, enter a unique title and description, select HIGH severity, and leave the default owner unchanged.
    - expect: The form contains the values entered and the logged-in user's username as owner.
  2. Click Save.
    - expect: The dialog closes.
    - expect: The board shows the newly created bug with the unique title, HIGH severity, and expected owner.
  3. Reload the board.
    - expect: The created bug remains visible, confirming the saved data persists.

#### 1.3. should block creation when a required text field is blank

**File:** `tests/create-bug/create-bug-required-fields.spec.ts`

**Steps:**
  1. For each of Title, Owner, and Description, open New Bug, fill every other required field with valid values, leave the selected field blank, and click Save. Use a unique title for each attempt where applicable.
    - expect: The dialog stays open and communicates the missing required field.
    - expect: No bug is created for the invalid attempt.
  2. Verify Severity is a valid selected option; the available dropdown choices are HIGH, MID, and LOW, and it defaults to MID.
    - expect: The form cannot be submitted with an empty severity selection through the available UI choices.

#### 1.4. should discard entered values when creation is cancelled

**File:** `tests/create-bug/create-bug-cancel.spec.ts`

**Steps:**
  1. Open New Bug, enter a unique title and other form data, then click Cancel.
    - expect: The dialog closes.
    - expect: No bug with the unique title appears on the board.
  2. Open New Bug again.
    - expect: The previous unsaved values were not saved as a bug.

#### 1.5. should close the create dialog with the close button or Escape

**File:** `tests/create-bug/create-bug-dismiss.spec.ts`

**Steps:**
  1. Enter a unique title, then click the dialog's Close (X) button.
    - expect: The dialog closes without creating a bug.
  2. Reopen the dialog, enter a unique title, and press Escape.
    - expect: The dialog closes without creating a bug.

#### 1.6. should preserve form data when the backdrop is clicked

**File:** `tests/create-bug/create-bug-backdrop.spec.ts`

**Steps:**
  1. Open New Bug and enter a unique title and description.
    - expect: The dialog shows the entered values.
  2. Click the dimmed area outside the dialog.
    - expect: The dialog remains open and the entered values are preserved.
