export const RATE = "$50 per hour";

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
        <option>Either / No preference</option>
        <option>In-person</option>
        <option>Online</option>
      </select>
    </label>
  );
}
