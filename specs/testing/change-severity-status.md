# BuggyBoard Change Severity and Status E2E Test Plan

## Application Overview

Plan for end-to-end coverage of changing a bug's severity or state in BuggyBoard. Live exploration confirmed that the board row opens an Edit bug modal; the modal has Severity and State dropdowns, and Save persists changes and closes it. Tests should verify saved values on the board, through the state filter/edit modal, and after reload. The authenticated seed is tests/seed.spec.ts; each test creates its own uniquely titled bug through the UI.

## Test Scenarios

### 1. Changing bug severity or state

**Seed:** `tests/seed.spec.ts`

#### 1.1. should change severity from the board and retain the new value

**File:** `tests/change-severity-status/change-severity.spec.ts`

**Steps:**
  1. Use the authenticated board. Create a bug with a unique title, a description, and the default owner; leave its initial severity as MID.
    - expect: The new bug appears in the Open board with severity MID.
  2. Click the bug's board row to open its Edit bug modal, then change Severity to HIGH.
    - expect: The edit modal shows the bug's unique title and HIGH as the selected severity.
  3. Save the edit.
    - expect: The modal closes and the board row for the same bug displays HIGH.
  4. Reload the board, locate the bug by its unique title, and reopen its edit modal.
    - expect: The board still displays HIGH after reload and the edit modal has HIGH selected, confirming the update persisted.

#### 1.2. should change state from Open to Closed and back from the board

**File:** `tests/change-severity-status/change-status.spec.ts`

**Steps:**
  1. Use the authenticated board. Create a bug with a unique title, a description, and the default owner.
    - expect: The new bug appears in the Open board, confirming its initial state is Open.
  2. Click the bug's row to open the Edit bug modal, change State to Closed, and save.
    - expect: The modal closes and the bug no longer appears in the Open board.
  3. Select the Closed board filter and locate the bug by its unique title.
    - expect: The bug appears in the Closed board.
  4. Reload the board, select Closed again if needed, and reopen the bug's edit modal.
    - expect: The bug remains in the Closed board after reload and its edit modal shows Closed as the selected state.
  5. Change State to Open in the edit modal and save, then select the Open board filter.
    - expect: The modal closes, the bug appears in the Open board, and it no longer appears in the Closed board.

## Live Exploration Notes

- The authenticated board initially showed no bugs. A temporary bug was created through the UI, then removed after exploration.
- Clicking the bug's board row opened an `Edit bug #<id>` modal. The modal displayed the bug's ID, title, severity, state, owner, and description.
- Severity was a dropdown with HIGH, MID, and LOW; State was a dropdown with Open and Closed. Save was disabled when no values had changed.
- Changing severity to HIGH and state to Closed together enabled Save. Saving closed the modal and returned to the Open board, which displayed `No bugs matched.`
- Selecting Closed showed the edited bug with HIGH severity. After navigating to the board again, selecting Closed showed the same values; reopening the modal showed HIGH and Closed selected.
- Exploration confirmed the board-row-to-edit-modal workflow. No separate bug detail page was observed.
