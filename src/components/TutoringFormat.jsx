import { business } from "../business";

export default function TutoringFormat({ value, onChange }) {
  return (
    <label>Format
      <select name="tutoringFormat" value={value} onChange={onChange}>
        {business.formats.map(format => <option key={format}>{format}</option>)}
      </select>
    </label>
  );
}
