/** Two-column table used by every chart's "Show data table" view. */
const DataTable = ({ caption, head, rows }: { caption: string; head: [string, string]; rows: [string, string][] }) => (
  <table className="w-full text-[12px]">
    <caption className="sr-only">{caption}</caption>
    <thead className="bg-gray-50 border-y border-gray-100">
      <tr>
        <th scope="col" className="px-3 py-1.5 text-left font-bold text-gray-500">{head[0]}</th>
        <th scope="col" className="px-3 py-1.5 text-right font-bold text-gray-500">{head[1]}</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-100">
      {rows.map(([a, b], i) => (
        <tr key={`${a}-${i}`}><td className="px-3 py-1.5 text-gray-700">{a}</td><td className="px-3 py-1.5 text-right font-semibold text-gray-900">{b}</td></tr>
      ))}
    </tbody>
  </table>
);

export default DataTable;
