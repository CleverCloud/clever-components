import { html } from 'lit';
import { describe, expect, it } from 'vitest';
// eslint-disable-next-line import-x/extensions
import { page, userEvent } from 'vitest/browser';
import { fixture, fixture as getElement } from '../../../vitest/lit-fixture.js';
import './cc-input-date.js';

function getInternalInput(element) {
  return element.shadowRoot.querySelector('#input');
}

function inputLocator(element) {
  return page.elementLocator(element).getByRole('textbox');
}

async function typeText(element, value) {
  await inputLocator(element).click();
  await userEvent.keyboard('{End}');
  await userEvent.type(inputLocator(element), value, { skipClick: true });
  await element.updateComplete;
}

async function replaceText(element, value) {
  await inputLocator(element).click();
  // Vitest userEvent notation: hold Control, press a, release Control, then press Backspace.
  // The Playwright provider executes these actions as native browser keyboard events.
  await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
  await element.updateComplete;
  await typeText(element, value);
}

async function moveInputCaretToPosition(element, position) {
  await inputLocator(element).click();
  await userEvent.keyboard('{Control>}a{/Control}{ArrowLeft}');
  for (let i = 0; i < position; i++) {
    await userEvent.keyboard('{ArrowRight}');
  }
}

describe('Component cc-input-date', () => {
  describe('valueAsDate method', () => {
    it('should return null when initial value is null', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      expect(element.valueAsDate).to.eql(null);
    });

    it('should return null when initial value is empty', async () => {
      const element = await getElement(`<cc-input-date value=""></cc-input-date>`);
      expect(element.valueAsDate).to.eql(null);
    });

    it('should return null when initial value is an invalid string', async () => {
      const element = await getElement(`<cc-input-date value="invalid date"></cc-input-date>`);
      expect(element.valueAsDate).to.eql(null);
    });

    it('should return null when initial value is an invalid date', async () => {
      const invalidDate = new Date('invalid date');
      const element = await getElement(html`<cc-input-date .value=${invalidDate}></cc-input-date>`);
      expect(element.valueAsDate).to.eql(null);
    });

    it('should return null after user types a invalid value', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      await typeText(element, 'invalid value');
      expect(element.valueAsDate).to.eql(null);
    });

    it('should return the right date after user types a valid value with ISO format', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      await typeText(element, '2023-07-31T20:11:12.259Z');
      expect(element.valueAsDate?.toISOString()).to.eql('2023-07-31T20:11:12.259Z');
    });

    it('should return the right date after user types a valid value with simple format', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      await typeText(element, '2023-07-31 20:11:12');
      expect(element.valueAsDate?.toISOString()).to.eql('2023-07-31T20:11:12.000Z');
    });

    it('should return null after user modifies the valid value to an invalid value', async () => {
      const element = await getElement(`<cc-input-date value="2023-07-31T20:11:12.259Z"></cc-input-date>`);
      await typeText(element, 'will-become-invalid-date');
      expect(element.valueAsDate).to.eql(null);
    });

    describe('with local timezone', () => {
      it('should return the right date after user types a valid value with ISO format', async () => {
        const element = await getElement(`<cc-input-date timezone="local"></cc-input-date>`);
        await typeText(element, '2023-07-31T20:11:12.259Z');
        expect(element.valueAsDate?.toISOString()).to.eql('2023-07-31T20:11:12.259Z');
      });

      it('should return the right date after user types a valid value with simple format', async () => {
        const element = await getElement(`<cc-input-date timezone="local"></cc-input-date>`);
        await typeText(element, '2023-07-31 20:11:12');
        expect(element.valueAsDate?.toISOString()).to.eql('2023-07-31T18:11:12.000Z');
      });
    });
  });

  describe('validate() method', () => {
    function assertValid(element) {
      expect(element.validate()).to.eql({ valid: true });
    }

    function assertInvalid(element, code) {
      expect(element.validate()).to.eql({ valid: false, code });
    }

    it('should be valid with default props', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      assertValid(element);
    });

    it('should be valid when not required and value is empty', async () => {
      const element = await getElement(`<cc-input-date value=""></cc-input-date>`);
      assertValid(element);
    });

    it('should be invalid with empty code when required and value is empty', async () => {
      const element = await getElement(`<cc-input-date required value=""></cc-input-date>`);
      assertInvalid(element, 'empty');
    });

    it('should become invalid with empty code when required property becomes true and value is empty', async () => {
      const element = await getElement(`<cc-input-date value=""></cc-input-date>`);
      assertValid(element);
      element.required = true;
      await element.updateComplete;
      assertInvalid(element, 'empty');
    });

    it('should become invalid with empty code when required is true and value becomes empty', async () => {
      const element = await getElement(`<cc-input-date required value="2023-07-31T20:11:12.259Z"></cc-input-date>`);
      assertValid(element);
      element.value = '';
      await element.updateComplete;
      assertInvalid(element, 'empty');
    });

    it('should become valid when required property becomes false and value is empty', async () => {
      const element = await getElement(`<cc-input-date required value=""></cc-input-date>`);
      assertInvalid(element, 'empty');
      element.required = false;
      await element.updateComplete;
      assertValid(element);
    });

    it('should become valid when required is true and value becomes non empty', async () => {
      const element = await getElement(`<cc-input-date required value=""></cc-input-date>`);
      assertInvalid(element, 'empty');
      element.value = '2023-07-31T20:11:12.259Z';
      await element.updateComplete;
      assertValid(element);
    });

    it('should be invalid with badInput code when initial value is an invalid date', async () => {
      const element = await getElement(`<cc-input-date value="invalid date"></cc-input-date>`);
      assertInvalid(element, 'badInput');
    });

    it('should be valid when value is a valid date', async () => {
      const element = await getElement(`<cc-input-date value="2023-07-31T20:11:12.259Z"></cc-input-date>`);
      assertValid(element);
    });

    it('should become valid when user types a valid date with ISO format', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      await typeText(element, '2023-07-31T20:11:12.259Z');
      assertValid(element);
    });

    it('should become valid when user types a valid date with simple format', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      await typeText(element, '2023-07-31 20:11:12');
      assertValid(element);
    });

    it('should become invalid with badInput code when user types a invalid date', async () => {
      const element = await getElement(`<cc-input-date></cc-input-date>`);
      await typeText(element, 'invalid date');
      assertInvalid(element, 'badInput');
    });

    it('should be invalid with rangeUnderflow code when value is lower that min', async () => {
      const element = await getElement(
        `<cc-input-date min="2023-07-31T21:00:00.000Z" value="2023-07-31T20:11:12.259Z"></cc-input-date>`,
      );
      assertInvalid(element, 'rangeUnderflow');
    });

    it('should become invalid with rangeUnderflow code when min changes', async () => {
      const element = await getElement(
        `<cc-input-date min="2023-07-31T20:00:00.000Z" value="2023-07-31T20:11:12.259Z"></cc-input-date>`,
      );
      element.min = '2023-07-31T21:00:00.000Z';
      await element.updateComplete;
      assertInvalid(element, 'rangeUnderflow');
    });

    it('should become invalid with rangeUnderflow code when user types a too low value', async () => {
      const element = await getElement(
        `<cc-input-date min="2023-07-31T21:00:00.000Z" value="2023-07-31T21:11:12.259Z"></cc-input-date>`,
      );
      await replaceText(element, '2023-07-31 20:11:12');
      assertInvalid(element, 'rangeUnderflow');
    });

    it('should be invalid with rangeOverflow code when value is higher that max', async () => {
      const element = await getElement(
        `<cc-input-date max="2023-07-31T20:00:00.000Z" value="2023-07-31T20:11:12.259Z"></cc-input-date>`,
      );
      assertInvalid(element, 'rangeOverflow');
    });

    it('should become invalid with rangeOverflow code when max changes', async () => {
      const element = await getElement(
        `<cc-input-date max="2023-07-31T21:00:00.000Z" value="2023-07-31T20:11:12.259Z"></cc-input-date>`,
      );
      element.max = '2023-07-31T20:00:00.000Z';
      await element.updateComplete;
      assertInvalid(element, 'rangeOverflow');
    });

    it('should become invalid with rangeOverflow code when user types a too high value', async () => {
      const element = await getElement(
        `<cc-input-date max="2023-07-31T21:00:00.000Z" value="2023-07-31T20:11:12.259Z"></cc-input-date>`,
      );
      await replaceText(element, '2023-07-31 21:11:12');
      assertInvalid(element, 'rangeOverflow');
    });

    it('should become valid when user types a date in min-max bounds', async () => {
      const element = await getElement(
        `<cc-input-date min="2023-07-31T20:00:00.000Z" max="2023-07-31T21:00:00.000Z" value="2023-07-31T19:11:12.259Z"></cc-input-date>`,
      );
      await replaceText(element, '2023-07-31 20:11:12');
      assertValid(element);
    });
  });

  describe('error class', () => {
    it('should be placed on internal input when errorMessage is set', async () => {
      const element = await fixture('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');

      element.errorMessage = 'Error';
      await element.updateComplete;

      const input = getInternalInput(element);
      expect(input.classList.contains('error')).toBe(true);
    });

    it('should be removed from internal input when error message is removed', async () => {
      const element = await fixture('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      element.errorMessage = 'Error';
      await element.updateComplete;

      element.errorMessage = '';
      await element.updateComplete;

      const input = getInternalInput(element);
      expect(input.classList.contains('error')).toBe(false);
    });

    it('should be not set on internal input when no error message defined', async () => {
      const element = await fixture('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      await element.updateComplete;

      const input = getInternalInput(element);
      expect(input.classList.contains('error')).toBe(false);
    });
  });

  describe('get value() method', () => {
    it('should return the invalid value when setting invalid value property', async () => {
      const element = await getElement('<cc-input-date value="invalid"></cc-input-date>');
      expect(element.value).to.equal('invalid');
    });

    it('should return the invalid value when changing value property to an invalid value', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      element.value = 'invalid value';
      await element.updateComplete;
      expect(element.value).to.equal('invalid value');
    });

    it('should return the right value when setting value from simple format string', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31 19:11:12"></cc-input-date>');
      expect(element.value).to.equal('2023-07-31T19:11:12.000Z');
    });

    it('should return the right value when setting value from simple format string and with local timezone', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31 19:11:12" timezone="local"></cc-input-date>');
      expect(element.value).to.equal('2023-07-31T17:11:12.000Z');
    });

    it('should return the right value when setting value from iso string', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      expect(element.value).to.equal('2023-07-31T19:11:12.259Z');
    });

    it('should return the right value when setting value from date', async () => {
      const date = new Date('2023-07-31T19:11:12.259Z');
      const element = await getElement(html`<cc-input-date .value=${date}></cc-input-date>`);
      expect(element.value).to.equal('2023-07-31T19:11:12.259Z');
    });

    it('should return the right value when modifying value with simple format string', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      element.value = '2023-07-31 20:11:12';
      await element.updateComplete;
      expect(element.value).to.equal('2023-07-31T20:11:12.000Z');
    });

    it('should return the right value when modifying value with simple format string and with local timezone', async () => {
      const element = await getElement(
        '<cc-input-date value="2023-07-31T19:11:12.259Z" timezone="local"></cc-input-date>',
      );
      element.value = '2023-07-31 20:11:12';
      await element.updateComplete;
      expect(element.value).to.equal('2023-07-31T18:11:12.000Z');
    });

    it('should return the right value when modifying value with iso string', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      element.value = '2023-07-31T20:11:12.259Z';
      await element.updateComplete;
      expect(element.value).to.equal('2023-07-31T20:11:12.259Z');
    });

    it('should return the right value when setting value from date', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      element.value = new Date('2023-07-31T20:11:12.259Z');
      await element.updateComplete;
      expect(element.value).to.equal('2023-07-31T20:11:12.259Z');
    });
  });

  describe('internal input value', () => {
    describe('with UTC timezone', () => {
      it('should have the right value after init', async () => {
        const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
        const input = getInternalInput(element);
        expect(input.value).to.equal('2023-07-31 19:11:12');
      });

      it('should have the right value after modifying value', async () => {
        const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
        element.value = '2023-07-31T20:11:12.259Z';
        await element.updateComplete;
        const input = getInternalInput(element);
        expect(input.value).to.equal('2023-07-31 20:11:12');
      });

      it('should have the formatted value after user typed an ISO date', async () => {
        const element = await getElement('<cc-input-date value=""></cc-input-date>');
        const input = getInternalInput(element);

        await typeText(element, '2023-07-31T20:11:12.259Z');
        expect(input.value).to.equal('2023-07-31 20:11:12');
      });
    });

    describe('with local timezone', () => {
      it('should have the right value after init', async () => {
        const element = await getElement(
          '<cc-input-date value="2023-07-31T19:11:12.259Z" timezone="local"></cc-input-date>',
        );
        const input = getInternalInput(element);
        expect(input.value).to.equal('2023-07-31 21:11:12');
      });

      it('should have the right value after modifying value', async () => {
        const element = await getElement(
          '<cc-input-date value="2023-07-31T19:11:12.259Z" timezone="local"></cc-input-date>',
        );
        element.value = '2023-07-31T20:11:12.259Z';
        await element.updateComplete;
        const input = getInternalInput(element);
        expect(input.value).to.equal('2023-07-31 22:11:12');
      });

      it('should have the formatted value after user typed an ISO date', async () => {
        const element = await getElement('<cc-input-date value="" timezone="local"></cc-input-date>');
        const input = getInternalInput(element);

        await typeText(element, '2023-07-31T20:11:12.259Z');
        expect(input.value).to.equal('2023-07-31 22:11:12');
        await element.updateComplete;
        expect(input.value).to.equal('2023-07-31 22:11:12');
      });
    });

    it('should have the invalid value when initializing with invalid value', async () => {
      const element = await getElement('<cc-input-date value="invalid value" timezone="local"></cc-input-date>');
      const input = getInternalInput(element);
      expect(input.value).to.equal('invalid value');
    });

    it('should have empty value after setting an invalid value', async () => {
      const element = await getElement(
        '<cc-input-date value="2023-07-31T19:11:12.259Z" timezone="local"></cc-input-date>',
      );
      element.value = 'invalid value';
      await element.updateComplete;
      const input = getInternalInput(element);
      expect(input.value).to.equal('invalid value');
    });

    it('should have the value that has been just typed by user', async () => {
      const element = await getElement('<cc-input-date value=""></cc-input-date>');
      const input = getInternalInput(element);

      await typeText(element, 'invalid');
      expect(input.value).to.equal('invalid');
      await element.updateComplete;
      expect(input.value).to.equal('invalid');

      await typeText(element, ' value');
      expect(input.value).to.equal('invalid value');
      await element.updateComplete;
      expect(input.value).to.equal('invalid value');
    });

    it('should have the right value after changing the timezone from local to UTC', async () => {
      const element = await getElement(
        '<cc-input-date value="2023-07-31T19:11:12.259Z" timezone="local"></cc-input-date>',
      );

      element.timezone = 'UTC';
      await element.updateComplete;
      const input = getInternalInput(element);
      expect(input.value).to.equal('2023-07-31 19:11:12');
    });

    it('should have the right value after changing the timezone from UTC to local', async () => {
      const element = await getElement('<cc-input-date value="2023-07-31T19:11:12.259Z"></cc-input-date>');
      element.timezone = 'local';
      await element.updateComplete;
      const input = getInternalInput(element);
      expect(input.value).to.equal('2023-07-31 21:11:12');
    });

    it('should reformat an actual paste of the same ISO value without changing the model', async () => {
      // The normalized date stays unchanged, but the pasted text must still be reformatted.
      // This exercises the live directive rather than a model change triggering a new binding.
      const value = '2023-07-31T19:11:12.000Z';
      const element = await getElement(html`<cc-input-date .value=${value}></cc-input-date>`);
      const input = getInternalInput(element);
      let paste;
      let inputType;
      input.addEventListener(
        'paste',
        (event) => {
          paste = { trusted: event.isTrusted, text: event.clipboardData.getData('text/plain') };
        },
        { once: true },
      );
      input.addEventListener(
        'input',
        (event) => {
          inputType = event.inputType;
        },
        { once: true },
      );

      await inputLocator(element).click();
      await userEvent.keyboard('{Control>}a{/Control}');
      await navigator.clipboard.writeText(value);
      await userEvent.keyboard('{Control>}v{/Control}');
      await element.updateComplete;

      expect(paste).toEqual({ trusted: true, text: value });
      expect(inputType).toBe('insertFromPaste');
      expect(element.value).toBe(value);
      expect(input.value).toBe('2023-07-31 19:11:12');
    });
  });

  describe('when user presses key', () => {
    async function checkAfterShift(initialDate, position, key, expectedDate) {
      const element = await getElement(html` <cc-input-date .value="${initialDate}"></cc-input-date>`);
      const input = getInternalInput(element);
      await moveInputCaretToPosition(element, position);
      expect(input.selectionStart).toBe(position);
      expect(input.selectionEnd).toBe(position);
      await userEvent.keyboard(`{${key}}`);
      await element.updateComplete;
      expect(element.value).toBe(expectedDate);
      expect(input.selectionStart).toBe(position);
      expect(input.selectionEnd).toBe(position);
    }

    describe('ArrowUp', () => {
      for (const position of [0, 1, 2, 3, 4]) {
        it(`should shift up date year when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowUp', '2024-07-31T19:11:12.259Z');
        });
      }
      for (const position of [5, 6, 7]) {
        it(`should shift up date month when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowUp', '2023-08-31T19:11:12.259Z');
        });
      }
      for (const position of [8, 9, 10]) {
        it(`should shift up date day when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowUp', '2023-08-01T19:11:12.259Z');
        });
      }
      for (const position of [11, 12, 13]) {
        it(`should shift up date hour when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowUp', '2023-07-31T20:11:12.259Z');
        });
      }
      for (const position of [14, 15, 16]) {
        it(`should shift up date minute when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowUp', '2023-07-31T19:12:12.259Z');
        });
      }
      for (const position of [17, 18, 19]) {
        it(`should shift up date second when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowUp', '2023-07-31T19:11:13.259Z');
        });
      }
    });

    describe('ArrowDown', () => {
      for (const position of [0, 1, 2, 3, 4]) {
        it(`should shift down date year when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowDown', '2022-07-31T19:11:12.259Z');
        });
      }
      for (const position of [5, 6, 7]) {
        it(`should shift down date month when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowDown', '2023-06-30T19:11:12.259Z');
        });
      }
      for (const position of [8, 9, 10]) {
        it(`should shift down date day when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowDown', '2023-07-30T19:11:12.259Z');
        });
      }
      for (const position of [11, 12, 13]) {
        it(`should shift down date hour when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowDown', '2023-07-31T18:11:12.259Z');
        });
      }
      for (const position of [14, 15, 16]) {
        it(`should shift down date minute when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowDown', '2023-07-31T19:10:12.259Z');
        });
      }
      for (const position of [17, 18, 19]) {
        it(`should shift down date second when cursor position is ${position}`, async () => {
          await checkAfterShift('2023-07-31T19:11:12.259Z', position, 'ArrowDown', '2023-07-31T19:11:11.259Z');
        });
      }
    });
  });
});
