import { LitElement, css, html } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { createRef, ref } from 'lit/directives/ref.js';
import {
  iconRemixArrowRightCircleLine as iconActiveStep,
  iconRemixAddLine as iconAdd,
  iconRemixCheckboxCircleLine as iconDoneStep,
  iconRemixArrowLeftLine as iconGoBack,
  iconRemixInformationFill as iconInfo,
  iconRemixCloseLine as iconRemove,
} from '../../assets/cc-remix.icons.js';
import { DateFormatter } from '../../lib/date/date-formatter.js';
import { shiftDateField } from '../../lib/date/date-utils.js';
import { getDocUrl } from '../../lib/dev-hub-url.js';
import { formSubmit } from '../../lib/form/form-submit-directive.js';
import { isStringEmpty } from '../../lib/utils.js';
import { i18n } from '../../translations/translation.js';
import '../cc-block/cc-block.js';
import '../cc-button/cc-button.js';
import '../cc-expand/cc-expand.js';
import '../cc-icon/cc-icon.js';
import '../cc-input-date/cc-input-date.js';
import '../cc-input-text/cc-input-text.js';
import '../cc-link/cc-link.js';
import '../cc-loader/cc-loader.js';
import '../cc-notice/cc-notice.js';
import '../cc-picker/cc-picker.js';
import '../cc-select/cc-select.js';
import { CcMateriaTsTokenCreateEvent } from './cc-materia-ts-token-creation-form.events.js';

const DEFAULT_EXPIRATION_DURATION = 'one-month';
const MAX_LABELS = 10;
const DATE_FORMATTER_SHORT = new DateFormatter('datetime-short', 'local');
const DATE_FORMATTER_ISO = new DateFormatter('datetime-iso', 'UTC');

/** @type {Map<ExpirationPreset['preset'], [DateField, number]>} */
const DURATION_TO_SHIFT_MAP = new Map([
  ['one-week', ['D', 7]],
  ['one-month', ['M', 1]],
  ['three-months', ['M', 3]],
  ['six-months', ['M', 6]],
  ['one-year', ['Y', 1]],
]);

/**
 * @import { MateriaTsTokenCreationFormState, MateriaTsTokenCreationFormStateLoaded, Expiration, ExpirationPreset, ExpirationDurationOptions, FormValues, MateriaTsTokenKind, MateriaTsTokenLabel } from './cc-materia-ts-token-creation-form.types.js'
 * @import { CcInputText } from '../cc-input-text/cc-input-text.js'
 * @import { CcInputDate } from '../cc-input-date/cc-input-date.js'
 * @import { DateField } from '../../lib/date/date.types.js'
 * @import { EventWithTarget } from '../../lib/events.types.js'
 * @import { PickerOption } from '../cc-picker/cc-picker.types.js'
 * @import { Ref } from 'lit/directives/ref.js'
 */

/**
 * A component that provides a multi-step form to create an additional token for a Materia TS add-on.
 *
 * This component guides users through a three-step process:
 *
 * 1. Configuration - Set the token name, description and tags (optional), its expiration date (or compute it from a duration preset), and whether it reads or writes series,
 * 2. Options - Set the Warp 10 labels the token is bound to (optional): a read token only reads the series carrying all of them, a write token sets them on every series it writes,
 * 3. Copy - View and copy the newly created token.
 *
 * ## Details
 *
 * * Labels whose key starts with a dot are reserved by Warp 10 and refused.
 * * The token is shown only once: the list of tokens does not display it.
 *
 * @cssdisplay block
 */
export class CcMateriaTsTokenCreationForm extends LitElement {
  static get properties() {
    return {
      state: { type: Object },
      tokenListHref: { type: String, attribute: 'token-list-href' },
      _labelKeyError: { type: String, state: true },
      _labelValueError: { type: String, state: true },
    };
  }

  /** @returns {FormValues} */
  static get DEFAULT_FORM_VALUES() {
    return {
      name: '',
      description: '',
      tags: [],
      expiration: {
        type: 'preset',
        preset: DEFAULT_EXPIRATION_DURATION,
      },
      kind: null,
      labels: [],
    };
  }

  /**
   * @param {ExpirationPreset['preset']} durationPreset
   * @returns {string} computed expiration date (ISO format)
   */
  static computeExpirationDate(durationPreset) {
    const [field, offset] = DURATION_TO_SHIFT_MAP.get(durationPreset);
    return DATE_FORMATTER_ISO.format(shiftDateField(new Date(), field, offset));
  }

  constructor() {
    super();

    /** @type {MateriaTsTokenCreationFormState} Sets the state of the component */
    this.state = {
      type: 'loaded',
      activeStep: 'configuration',
      values: CcMateriaTsTokenCreationForm.DEFAULT_FORM_VALUES,
    };

    /** @type {string} Sets the URL leading to the list of tokens of the add-on. */
    this.tokenListHref = '';

    /** @type {string|null} */
    this._labelKeyError = null;

    /** @type {string|null} */
    this._labelValueError = null;

    /** @type {Ref<CcInputDate>} */
    this._expirationDateInputRef = createRef();

    /** @type {Ref<CcInputText>} */
    this._labelKeyInputRef = createRef();

    /** @type {Ref<CcInputText>} */
    this._labelValueInputRef = createRef();

    this._expirationDateErrorMessages = {
      badInput: () =>
        i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-date.error.invalid', {
          date: DATE_FORMATTER_SHORT.format(shiftDateField(new Date(), 'Y', 1)),
        }),
      rangeUnderflow: () =>
        i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-date.error.range-underflow', {
          date: DATE_FORMATTER_SHORT.format(shiftDateField(new Date(), 'm', 15)),
        }),
      rangeOverflow: () =>
        i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-date.error.range-overflow', {
          date: DATE_FORMATTER_SHORT.format(shiftDateField(new Date(), 'Y', 1)),
        }),
    };
  }

  /** @returns {Array<{ label: string, value: ExpirationDurationOptions }>} */
  _getExpirationDurationOptions() {
    return [
      {
        label: i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.one-week'),
        value: 'one-week',
      },
      {
        label: i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.one-month'),
        value: 'one-month',
      },
      {
        label: i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.three-months'),
        value: 'three-months',
      },
      {
        label: i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.six-months'),
        value: 'six-months',
      },
      {
        label: i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.one-year'),
        value: 'one-year',
      },
      {
        label: i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.custom'),
        value: 'custom',
      },
    ];
  }

  /** @returns {Array<PickerOption>} */
  _getKindOptions() {
    return [
      {
        value: 'WRITE',
        body: i18n('cc-materia-ts-token-creation-form.configuration-step.kind.write'),
        footer: i18n('cc-materia-ts-token-creation-form.configuration-step.kind.write.description'),
      },
      {
        value: 'READ',
        body: i18n('cc-materia-ts-token-creation-form.configuration-step.kind.read'),
        footer: i18n('cc-materia-ts-token-creation-form.configuration-step.kind.read.description'),
      },
    ];
  }

  /**
   * @param {Expiration} expiration
   * @returns {string} the expiration date (ISO format)
   */
  _getExpirationDate(expiration) {
    if (expiration.type === 'custom') {
      return expiration.date;
    }
    return CcMateriaTsTokenCreationForm.computeExpirationDate(expiration.preset);
  }

  /** @param {Partial<FormValues>} values */
  _updateValues(values) {
    if (this.state.type !== 'loaded' || this.state.activeStep === 'copy') {
      return;
    }
    this.state = { ...this.state, values: { ...this.state.values, ...values } };
  }

  /**
   * @param {string} key
   * @param {Array<MateriaTsTokenLabel>} labels
   * @returns {string|null}
   */
  _getLabelKeyError(key, labels) {
    if (isStringEmpty(key)) {
      return i18n('cc-materia-ts-token-creation-form.options-step.label.key.error.empty');
    }
    if (key.startsWith('.')) {
      return i18n('cc-materia-ts-token-creation-form.options-step.label.key.error.reserved');
    }
    if (labels.some((label) => label.key === key)) {
      return i18n('cc-materia-ts-token-creation-form.options-step.label.key.error.duplicate');
    }
    if (labels.length >= MAX_LABELS) {
      return i18n('cc-materia-ts-token-creation-form.options-step.label.key.error.too-many', { max: MAX_LABELS });
    }
    return null;
  }

  /** @param {Event} event */
  _onConfigLinkClick(event) {
    event.preventDefault();
    // to make sure the console router doesn't pick this event as a navigation
    event.stopPropagation();
    if (this.state.type !== 'loaded' || this.state.activeStep !== 'options') {
      return;
    }
    this.state = { ...this.state, activeStep: 'configuration' };
  }

  _onConfigFormSubmit() {
    if (this.state.type !== 'loaded' || this.state.activeStep !== 'configuration') {
      return;
    }
    this.state = { ...this.state, activeStep: 'options' };
  }

  _onOptionsFormSubmit() {
    if (this.state.type !== 'loaded' || this.state.activeStep !== 'options') {
      return;
    }
    const { name, description, tags, expiration, kind, labels } = this.state.values;

    this.dispatchEvent(
      new CcMateriaTsTokenCreateEvent({
        kind,
        name,
        description: isStringEmpty(description) ? undefined : description,
        tags,
        expirationDate: this._getExpirationDate(expiration),
        labels: Object.fromEntries(labels.map(({ key, value }) => [key, value])),
      }),
    );
  }

  /** @param {EventWithTarget<CcInputText | CcInputDate> & { detail: string }} event */
  _onInput(event) {
    const name = event.target.name;
    if (name === 'expirationDate') {
      this._updateValues({ expiration: { type: 'custom', date: event.detail } });
    } else if (name === 'name' || name === 'description') {
      this._updateValues({ [name]: event.detail });
    }
  }

  /** @param {CustomEvent<Array<string>>} event */
  _onTagsChange({ detail: tags }) {
    this._updateValues({ tags: tags.filter((tag) => !isStringEmpty(tag)) });
  }

  /** @param {EventWithTarget<HTMLElement> & { detail: string }} event */
  _onSelect(event) {
    if (this.state.type !== 'loaded' || this.state.activeStep === 'copy') {
      return;
    }
    if (event.target.getAttribute('name') === 'kind') {
      this._updateValues({ kind: /** @type {MateriaTsTokenKind} */ (event.detail) });
      return;
    }

    const value = /** @type {ExpirationDurationOptions} */ (event.detail);
    const currentExpiration = this.state.values.expiration;
    const currentPreset = currentExpiration.type === 'preset' ? currentExpiration.preset : DEFAULT_EXPIRATION_DURATION;
    this._updateValues({
      expiration:
        value === 'custom'
          ? { type: 'custom', date: CcMateriaTsTokenCreationForm.computeExpirationDate(currentPreset) }
          : { type: 'preset', preset: value },
    });
  }

  _onLabelAdd() {
    if (this.state.type !== 'loaded' || this.state.activeStep !== 'options') {
      return;
    }
    const key = this._labelKeyInputRef.value.value.trim();
    const value = this._labelValueInputRef.value.value.trim();
    const labels = this.state.values.labels;

    this._labelKeyError = this._getLabelKeyError(key, labels);
    this._labelValueError = isStringEmpty(value)
      ? i18n('cc-materia-ts-token-creation-form.options-step.label.value.error.empty')
      : null;
    if (this._labelKeyError != null || this._labelValueError != null) {
      return;
    }

    this._updateValues({ labels: [...labels, { key, value }] });
    this._labelKeyInputRef.value.value = '';
    this._labelValueInputRef.value.value = '';
    this._labelKeyInputRef.value.focus();
  }

  /** @param {string} key */
  _onLabelRemove(key) {
    if (this.state.type !== 'loaded' || this.state.activeStep !== 'options') {
      return;
    }
    this._updateValues({ labels: this.state.values.labels.filter((label) => label.key !== key) });
  }

  /**
   * Handle focus after transition (will only be triggered if `prefers-reduced-motion: no-preference`)
   * It is important to only move focus after the transition is complete because moving focus before that makes the transition fail
   *
   * @param {TransitionEvent & { currentTarget: HTMLDivElement }} event
   */
  _onTransitionEnd(event) {
    if (event.propertyName === 'visibility') {
      /** @type {CcInputText} */
      const firstActiveInput = event.currentTarget.querySelector('.steps-content__step-item--active cc-input-text');
      firstActiveInput?.focus();
    }
  }

  render() {
    const { activeStep, values } = this.state;
    const token = this.state.type === 'loaded' && this.state.activeStep === 'copy' ? this.state.token : '';
    const isWaiting = this.state.type === 'creating';

    return html`
      <cc-block>
        <div slot="header-title">${i18n('cc-materia-ts-token-creation-form.heading')}</div>
        <div slot="content">
          ${this._renderStepsNav(activeStep, isWaiting)}
          <cc-expand>
            <div class="steps-content" @transitionend=${this._onTransitionEnd}>
              <div
                class="steps-content__step-item ${classMap({
                  'steps-content__step-item--active': activeStep === 'configuration',
                  'steps-content__step-item--out-left': activeStep !== 'configuration',
                })}"
              >
                ${this._renderConfigurationForm(values)}
              </div>
              <div
                class="steps-content__step-item ${classMap({
                  'steps-content__step-item--active': activeStep === 'options',
                  'steps-content__step-item--out-right': activeStep === 'configuration',
                  'steps-content__step-item--out-left': activeStep === 'copy',
                })}"
              >
                ${this._renderOptionsForm(values.labels, isWaiting)}
              </div>
              <div
                class="steps-content__step-item ${classMap({
                  'steps-content__step-item--active': activeStep === 'copy',
                  'steps-content__step-item--out-right': activeStep !== 'copy',
                })}"
              >
                ${this._renderCopyStep(token)}
              </div>
            </div>
          </cc-expand>
        </div>
        <div slot="footer-right">
          <cc-link href=${getDocUrl('/addons/materia-ts')} .icon=${iconInfo}>
            ${i18n('cc-materia-ts-token-creation-form.doc-link')}
          </cc-link>
        </div>
      </cc-block>
    `;
  }

  /**
   * @param {MateriaTsTokenCreationFormStateLoaded['activeStep']} activeStep
   * @param {boolean} isWaiting
   */
  _renderStepsNav(activeStep, isWaiting) {
    const steps = [
      {
        text: i18n('cc-materia-ts-token-creation-form.configuration-step.nav'),
        isLoading: false,
        isActive: activeStep === 'configuration',
        isClickable: activeStep === 'options' && !isWaiting,
        isDone: activeStep !== 'configuration',
      },
      {
        text: i18n('cc-materia-ts-token-creation-form.options-step.nav'),
        isLoading: isWaiting,
        isActive: activeStep === 'options',
        isClickable: false,
        isDone: activeStep === 'copy',
      },
      {
        text: i18n('cc-materia-ts-token-creation-form.copy-step.nav'),
        isLoading: false,
        isActive: activeStep === 'copy',
        isClickable: false,
        isDone: false,
      },
    ];

    return html`
      <nav aria-label=${i18n('cc-materia-ts-token-creation-form.nav.aria-label')}>
        <ol class="steps-nav">
          ${steps.map(
            (step) => html`
              <li
                class="steps-nav__item ${classMap({
                  'steps-nav__item--active': step.isActive,
                  'steps-nav__item--done': step.isDone,
                })}"
                aria-current=${ifDefined(step.isActive ? 'step' : undefined)}
              >
                ${step.isLoading ? html`<cc-loader class="steps-nav__item__loader"></cc-loader>` : ''}
                ${step.isActive && !step.isLoading ? html`<cc-icon .icon=${iconActiveStep} size="lg"></cc-icon>` : ''}
                ${step.isDone ? html`<cc-icon .icon=${iconDoneStep} size="lg"></cc-icon>` : ''}
                ${step.isClickable
                  ? html`<a @click=${this._onConfigLinkClick} href="#">${step.text}</a>`
                  : html`<span>${step.text}</span>`}
              </li>
            `,
          )}
        </ol>
      </nav>
    `;
  }

  /** @param {FormValues} values */
  _renderConfigurationForm({ name, description, tags, expiration, kind }) {
    const isCustom = expiration.type === 'custom';
    const expirationDuration = expiration.type === 'preset' ? expiration.preset : expiration.type;

    return html`
      <form
        name="configuration-form"
        class="form"
        ${formSubmit(this._onConfigFormSubmit.bind(this))}
        @cc-input=${this._onInput}
        @cc-tags-change=${this._onTagsChange}
        @cc-select=${this._onSelect}
      >
        <h3 class="form__heading">${i18n('cc-materia-ts-token-creation-form.configuration-step.info-heading')}</h3>
        <cc-input-text
          label=${i18n('cc-materia-ts-token-creation-form.configuration-step.name')}
          name="name"
          required
          .value=${name}
        ></cc-input-text>
        <cc-input-text
          label=${i18n('cc-materia-ts-token-creation-form.configuration-step.description')}
          name="description"
          .value=${description}
        >
          <p slot="help">${i18n('cc-materia-ts-token-creation-form.configuration-step.description.help')}</p>
        </cc-input-text>
        <cc-input-text
          label=${i18n('cc-materia-ts-token-creation-form.configuration-step.tags')}
          name="tags"
          .tags=${tags}
        >
          <p slot="help">${i18n('cc-materia-ts-token-creation-form.configuration-step.tags.help')}</p>
        </cc-input-text>

        <h3 class="form__heading">${i18n('cc-materia-ts-token-creation-form.configuration-step.access-heading')}</h3>
        <div class="form__expiration">
          <cc-select
            label=${i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration')}
            name="expirationDuration"
            required
            .options=${this._getExpirationDurationOptions()}
            value=${expirationDuration}
          >
            ${isCustom
              ? html`<p slot="help">
                  ${i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-duration.help')}
                </p>`
              : ''}
          </cc-select>
          <cc-input-date
            label=${i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-date')}
            name="expirationDate"
            ?required=${isCustom}
            ?readonly=${!isCustom}
            .value=${this._getExpirationDate(expiration)}
            .min=${shiftDateField(new Date(), 'm', 15)}
            .max=${shiftDateField(new Date(), 'Y', 1)}
            .customErrorMessages=${this._expirationDateErrorMessages}
            timezone="local"
            ${ref(this._expirationDateInputRef)}
          >
            ${isCustom
              ? html`<p slot="help">
                  ${i18n('cc-materia-ts-token-creation-form.configuration-step.expiration-date.help')}
                </p>`
              : ''}
          </cc-input-date>
        </div>
        <cc-picker
          label=${i18n('cc-materia-ts-token-creation-form.configuration-step.kind')}
          name="kind"
          required
          selection-style="radio"
          .options=${this._getKindOptions()}
          value=${ifDefined(kind ?? undefined)}
        ></cc-picker>

        <div class="form__actions">
          <cc-link mode="subtle" class="form__actions__back" href=${this.tokenListHref} .icon=${iconGoBack}>
            <span>${i18n('cc-materia-ts-token-creation-form.configuration-step.back')}</span>
          </cc-link>
          <cc-button class="form__actions__submit" primary type="submit">
            ${i18n('cc-materia-ts-token-creation-form.continue')}
          </cc-button>
        </div>
      </form>
    `;
  }

  /**
   * @param {Array<MateriaTsTokenLabel>} labels
   * @param {boolean} isWaiting
   */
  _renderOptionsForm(labels, isWaiting) {
    return html`
      <form name="options-form" class="form" ${formSubmit(this._onOptionsFormSubmit.bind(this))}>
        <h3 class="form__heading">${i18n('cc-materia-ts-token-creation-form.options-step.labels-heading')}</h3>
        <p class="form__intro">${i18n('cc-materia-ts-token-creation-form.options-step.labels-intro')}</p>
        <div class="label-add">
          <cc-input-text
            class="label-add__input"
            label=${i18n('cc-materia-ts-token-creation-form.options-step.label.key')}
            ?readonly=${isWaiting}
            .errorMessage=${this._labelKeyError}
            @cc-request-submit=${(/** @type {Event} */ e) => {
              e.stopPropagation();
              this._onLabelAdd();
            }}
            ${ref(this._labelKeyInputRef)}
          >
            <p slot="help">${i18n('cc-materia-ts-token-creation-form.options-step.label.key.help')}</p>
          </cc-input-text>
          <cc-input-text
            class="label-add__input"
            label=${i18n('cc-materia-ts-token-creation-form.options-step.label.value')}
            ?readonly=${isWaiting}
            .errorMessage=${this._labelValueError}
            @cc-request-submit=${(/** @type {Event} */ e) => {
              e.stopPropagation();
              this._onLabelAdd();
            }}
            ${ref(this._labelValueInputRef)}
          ></cc-input-text>
          <cc-button
            class="label-add__button"
            primary
            .icon=${iconAdd}
            ?disabled=${isWaiting}
            @cc-click=${this._onLabelAdd}
          >
            ${i18n('cc-materia-ts-token-creation-form.options-step.label.add')}
          </cc-button>
        </div>
        ${labels.length > 0
          ? html`
              <ul class="labels">
                ${labels.map(
                  ({ key, value }) => html`
                    <li class="labels__item">
                      <code class="labels__item__text">${`${key}=${value}`}</code>
                      <cc-button
                        danger
                        outlined
                        hide-text
                        circle
                        .icon=${iconRemove}
                        ?disabled=${isWaiting}
                        @cc-click=${() => this._onLabelRemove(key)}
                      >
                        ${i18n('cc-materia-ts-token-creation-form.options-step.label.remove', { key })}
                      </cc-button>
                    </li>
                  `,
                )}
              </ul>
            `
          : ''}

        <div class="form__actions">
          ${isWaiting
            ? html`
                <span class="form__actions__back form__actions__back--disabled">
                  <cc-icon .icon=${iconGoBack}></cc-icon>
                  <span>${i18n('cc-materia-ts-token-creation-form.options-step.back')}</span>
                </span>
              `
            : html`
                <cc-link
                  mode="subtle"
                  class="form__actions__back"
                  href="#"
                  .icon=${iconGoBack}
                  @click=${this._onConfigLinkClick}
                >
                  <span>${i18n('cc-materia-ts-token-creation-form.options-step.back')}</span>
                </cc-link>
              `}
          <cc-button class="form__actions__submit" primary type="submit" ?waiting=${isWaiting}>
            ${i18n('cc-materia-ts-token-creation-form.options-step.submit')}
          </cc-button>
        </div>
      </form>
    `;
  }

  /** @param {string} token */
  _renderCopyStep(token) {
    return html`
      <div class="copy-step">
        <cc-input-text
          label=${i18n('cc-materia-ts-token-creation-form.copy-step.token')}
          readonly
          secret
          clipboard
          .value=${token}
        ></cc-input-text>
        <cc-notice intent="info" message=${i18n('cc-materia-ts-token-creation-form.copy-step.info')}></cc-notice>
        <cc-link class="copy-step__confirm" mode="button" href=${this.tokenListHref}>
          <span>${i18n('cc-materia-ts-token-creation-form.copy-step.back-to-list')}</span>
        </cc-link>
      </div>
    `;
  }

  static get styles() {
    return [
      // language=CSS
      css`
        :host {
          display: block;

          --transition-duration: 300ms;
        }

        @media (prefers-reduced-motion) {
          :host {
            --transition-duration: 0ms;
          }
        }

        p {
          margin: 0;
        }

        .steps-nav {
          column-gap: var(--cc-spacing-8, 2em);
          display: flex;
          flex-wrap: wrap;
          list-style: none;
          margin: 0;
          margin-block: var(--cc-spacing-5, 1em);
          padding: 0;
          row-gap: var(--cc-spacing-5, 1em);
        }

        .steps-nav__item {
          --cc-icon-size: 1.3em;

          align-items: center;
          border-top: 3px solid currentcolor;
          color: var(--cc-color-text-weak, #404040);
          display: flex;
          flex: 1 1 10em;
          gap: var(--cc-spacing-3, 0.5em);
          line-height: 1.3em;
          padding-block: var(--cc-spacing-5, 1em);
          transition: all var(--transition-duration) ease-in-out;
        }

        .steps-nav__item a {
          color: inherit;
          text-decoration: none;
        }

        .steps-nav__item--active {
          color: var(--cc-color-text-primary, #3569aa);
        }

        .steps-nav__item--done {
          color: var(--cc-color-text-success, #098846);
        }

        .steps-nav__item__loader {
          height: 1.3em;
          width: 1.3em;
        }

        cc-expand {
          margin-inline: calc(var(--cc-spacing-5, 1em) * -1);
          padding: var(--cc-spacing-5, 1em);
          transition: all var(--transition-duration) ease-in-out;
        }

        .steps-content {
          display: grid;
          grid-template-areas: 'step';
        }

        .steps-content__step-item {
          display: block;
          grid-area: step;
          height: auto;
          opacity: 1;
          transform: translateX(0);
          transition:
            transform var(--transition-duration) ease-in-out,
            opacity var(--transition-duration) ease-in-out;
          visibility: visible;
        }

        .steps-content__step-item--out-left,
        .steps-content__step-item--out-right {
          height: 0;
          opacity: 0;
          transition:
            transform var(--transition-duration) ease-in-out,
            opacity var(--transition-duration) ease-in-out,
            visibility var(--transition-duration) ease-in-out var(--transition-duration);
          visibility: hidden;
        }

        .steps-content__step-item--out-left {
          transform: translateX(-110%);
        }

        .steps-content__step-item--out-right {
          transform: translateX(110%);
        }

        .form {
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
        }

        .form__heading {
          color: var(--cc-color-text-primary-strongest, #012a51);
          font-size: 1.1em;
          margin: 0;
        }

        .form__expiration {
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-7, 1.5em);
        }

        .form__expiration cc-select,
        .form__expiration cc-input-date {
          flex: 1 1 18em;
        }

        cc-picker {
          --cc-picker-tiles-width: 100%;
        }

        cc-picker::part(tiles) {
          display: grid;
          gap: var(--cc-spacing-5, 1em);
          grid-template-columns: repeat(auto-fit, minmax(15em, 1fr));
        }

        .label-add {
          align-items: start;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-5, 1em);
        }

        .label-add__input {
          flex: 1 1 14em;
        }

        .label-add__button {
          margin-top: 1.6em;
        }

        .labels {
          display: grid;
          gap: var(--cc-spacing-3, 0.5em);
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .labels__item {
          align-items: center;
          display: flex;
          gap: var(--cc-spacing-5, 1em);
        }

        .labels__item__text {
          background-color: var(--cc-color-bg-neutral, #f5f5f5);
          border: 1px solid var(--cc-color-border-neutral-weak, #e7e7e7);
          border-radius: var(--cc-border-radius-default, 0.25em);
          flex: 1 1 auto;
          font-family: var(--cc-ff-monospace, monospace);
          overflow-wrap: anywhere;
          padding: var(--cc-spacing-3, 0.5em);
        }

        .form__actions {
          align-items: center;
          display: flex;
          flex-wrap: wrap;
          gap: var(--cc-spacing-7, 1.5em);
          justify-content: flex-end;
          margin-top: var(--cc-spacing-5, 1em);
        }

        .form__actions__back {
          align-items: center;
          color: var(--cc-color-text-weak, #404040);
          display: flex;
          gap: var(--cc-spacing-3, 0.5em);
          text-decoration: none;
        }

        .form__actions__submit {
          flex: 0 1 12.5em;
        }

        .copy-step {
          display: grid;
          gap: var(--cc-spacing-7, 1.5em);
        }

        .copy-step__confirm {
          justify-self: end;
        }
      `,
    ];
  }
}

window.customElements.define('cc-materia-ts-token-creation-form', CcMateriaTsTokenCreationForm);
