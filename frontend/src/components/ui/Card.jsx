export default function Card({ as: Tag = "div", glow = false, className = "", children, ...props }) {
  return (
    <Tag className={`glass rounded-3xl ${glow ? "glow-gold" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}
