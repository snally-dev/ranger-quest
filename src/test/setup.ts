import "@testing-library/jest-dom/vitest";

// jsdom does not implement the modal lifecycle. Chrome exercises the native dialog in QA.
if (!HTMLDialogElement.prototype.showModal)
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
