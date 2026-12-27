import ChatBotIcon from "../assets/SVG/ChatBotIconLentera.svg";

export const PageHeader = ({
  title,
  subtitle,
  eyebrow = "LENTERA AI",
  isLoginBanner = false,
  className = "",
}) => (
  <header
    className={`page-header${isLoginBanner ? " login-banner" : ""}${className ? ` ${className}` : ""}`}
  >
    <div className="page-header-copy">
      <p className="page-header-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="page-header-subtitle">{subtitle}</p>
    </div>
    <img
      className="page-header-illustration"
      src={ChatBotIcon}
      alt=""
      aria-hidden="true"
    />
  </header>
);

export const Card = ({ title, children }) => (
  <section className="card">
    {title && <h3>{title}</h3>}
    {children}
  </section>
);

export const Button = ({ isSecondary, isFullWidth, ...props }) => (
  <button
    className={`btn ${isSecondary ? "btn--secondary" : ""} ${isFullWidth ? "btn--full-width" : ""}`}
    {...props}
  />
);

export const ProgressBar = ({ value }) => (
  <div className="bar">
    <i style={{ width: `${value}%` }} />
  </div>
);

export const Chips = ({ options, selectedValue, setSelectedValue }) => (
  <div>
    {options.map((option) => (
      <Button
        key={option}
        type="button"
        isSecondary={selectedValue !== option}
        onClick={() => setSelectedValue(option)}
      >
        {option}
      </Button>
    ))}
  </div>
);

export const Options = ({
  options,
  isSelected,
  chooseOption,
  allowMultiple,
}) => (
  <div className="row">
    {options.map((option) => (
      <button
        key={option}
        className={`opt ${allowMultiple ? "multi" : ""}`}
        aria-pressed={isSelected(option)}
        onClick={() => chooseOption(option)}
      >
        {allowMultiple && isSelected(option) ? "✓ " : ""}
        {option}
      </button>
    ))}
  </div>
);
