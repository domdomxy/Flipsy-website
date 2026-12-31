// A channel or role drawn the way Discord draws a mention
export default function Mention({ role = false, name, color = '' }) {
  return <span className="mention" style={color ? { '--mention': color } : undefined}>{role ? '@' : '#'}{name}</span>;
}
