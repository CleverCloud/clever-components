import { css } from 'lit';

// language=CSS
export const dashboardLinkStyles = css`
  cc-info-row > cc-link {
    display: flex;
  }

  .resources {
    display: flex;
    flex-wrap: wrap;
    gap: var(--cc-spacing-3, 0.5em) var(--cc-spacing-7, 1.5em);
    margin: 0;
    padding: 0;
  }

  .resources li {
    align-items: center;
    display: flex;
    gap: var(--cc-spacing-3, 0.5em);
  }

  .resources cc-img {
    border-radius: var(--cc-border-radius-xs, 0.15em);
    height: 1.5em;
    width: 1.5em;
  }
`;
