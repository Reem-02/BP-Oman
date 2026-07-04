export default function Tooltip({ text, children, position = "right", style }) {
  return (
    <span className={`tooltip-wrapper tooltip-${position}`} style={style}>
      {children}
      <span className="tooltip-box">{text}</span>
    </span>
  );
}