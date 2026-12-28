export type MateriaTsTokenCreationFormState =
  | MateriaTsTokenCreationFormStateLoaded
  | MateriaTsTokenCreationFormStateCreating;

export type MateriaTsTokenCreationFormStateLoaded =
  | MateriaTsTokenCreationFormStateLoadedConfiguration
  | MateriaTsTokenCreationFormStateLoadedOptions
  | MateriaTsTokenCreationFormStateLoadedCopy;

export interface MateriaTsTokenCreationFormStateLoadedConfiguration {
  type: 'loaded';
  activeStep: 'configuration';
  values: FormValues;
}

export interface MateriaTsTokenCreationFormStateLoadedOptions {
  type: 'loaded';
  activeStep: 'options';
  values: FormValues;
}

export interface MateriaTsTokenCreationFormStateCreating {
  type: 'creating';
  activeStep: 'options';
  values: FormValues;
}

/*
 * Form values must be provided because they are visible during the transition from the 'options' to 'copy' step
 */
export interface MateriaTsTokenCreationFormStateLoadedCopy {
  type: 'loaded';
  activeStep: 'copy';
  values: FormValues;
  token: string;
}

export type Expiration = ExpirationPreset | ExpirationCustom;

export interface ExpirationPreset {
  type: 'preset';
  preset: 'one-week' | 'one-month' | 'three-months' | 'six-months' | 'one-year';
}

export interface ExpirationCustom {
  type: 'custom';
  /** ISO format */
  date: string;
}

export interface FormValues {
  name: string;
  description: string;
  tags: Array<string>;
  expiration: Expiration;
  /** `null` until users pick one. */
  kind: MateriaTsTokenKind | null;
  labels: Array<MateriaTsTokenLabel>;
}

export type MateriaTsTokenKind = 'READ' | 'WRITE';

export interface MateriaTsTokenLabel {
  key: string;
  value: string;
}

export interface NewMateriaTsToken {
  kind: MateriaTsTokenKind;
  name: string;
  description?: string;
  tags: Array<string>;
  /** ISO format */
  expirationDate: string;
  labels: Record<string, string>;
}

export type ExpirationDurationOptions = ExpirationPreset['preset'] | ExpirationCustom['type'];
