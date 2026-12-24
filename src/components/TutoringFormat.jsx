import { business, RATE } from "../business";

export default function TutoringFormat({ value, onChange }) {
  return (
    <label className="block mb-4 text-gray-800">
      Preferred tutoring format ({RATE})
      <select
        name="tutoringFormat"
        value={value}
        onChange={onChange}
        className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-3"
      >
        {business.formats.map(format => <option key={format}>{format}</option>)}
      </select>
    </label>
  );
}
