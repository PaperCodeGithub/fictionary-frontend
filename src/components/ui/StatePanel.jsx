import './StatePanel.css';

const StatePanel = ({
  variant = 'loading',
  title = 'Unsealing the archive...',
  subtitle = '',
  action = null,
}) => (
  <div
    className={`tcg-state tcg-state--${variant}`}
    role={variant === 'error' ? 'alert' : 'status'}
    aria-live={variant === 'error' ? 'assertive' : 'polite'}
  >
    {variant === 'loading' ? (
      <div className="tcg-ritual" aria-hidden="true">
        <span className="tcg-ritual__halo" />
        <span className="tcg-ritual__rune tcg-ritual__rune--outer" />
        <span className="tcg-ritual__rune tcg-ritual__rune--inner" />

        <div className="tcg-ritual__deck">
          <div className="tcg-ritual__card tcg-ritual__card--back">
            <span className="tcg-ritual__card-sigil" />
          </div>
          <div className="tcg-ritual__card tcg-ritual__card--mid">
            <span className="tcg-ritual__card-sigil" />
          </div>
          <div className="tcg-ritual__card tcg-ritual__card--front">
            <span className="tcg-ritual__gem" />
            <span className="tcg-ritual__line tcg-ritual__line--top" />
            <span className="tcg-ritual__line tcg-ritual__line--bot" />
          </div>
        </div>

        <span className="tcg-ritual__spark tcg-ritual__spark--1" />
        <span className="tcg-ritual__spark tcg-ritual__spark--2" />
        <span className="tcg-ritual__spark tcg-ritual__spark--3" />
      </div>
    ) : (
      <div className="tcg-state__emblem" aria-hidden="true">
        <span className="tcg-state__diamond" />
      </div>
    )}
    <p className="tcg-state__title">{title}</p>
    {subtitle && <p className="tcg-state__subtitle">{subtitle}</p>}
    {action && <div className="tcg-state__action">{action}</div>}
  </div>
);

export default StatePanel;
