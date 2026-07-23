export function H1({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight text-balance">
      {children}
    </h1>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0">
      {children}
    </h2>
  );
}

export function H3({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="scroll-m-20 text-2xl font-semibold tracking-tight">
      {children}
    </h3>
  );
}

export function H4({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="scroll-m-20 text-xl font-semibold tracking-tight">
      {children}
    </h4>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="leading-7 not-first:mt-6">{children}</p>;
}

export function Blockquote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="mt-6 border-l-2 pl-6 italic">{children}</blockquote>
  );
}

// type TableProps = {
//   tableHead: unknown[]
//   tableData: unknown[]
// }

// export function Table({ tableHead, tableData }: TableProps) {
//   return (
//     <div className="my-6 w-full overflow-y-auto">
//       <table className="w-full">
//         <thead>
//           <tr className="m-0 border-t p-0 even:bg-muted">
//             {tableHead.map((head) => (
//               <th className="border px-4 py-2 text-left font-bold [[align=center]]:text-center [[align=right]]:text-right">
//                 {head}
//               </th>
//             ))}
//           </tr>
//         </thead>
//         <tbody>
//           <tr className="m-0 border-t p-0 even:bg-muted">
//             <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
//               Empty
//             </td>
//             <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
//               Overflowing
//             </td>
//           </tr>
//           <tr className="m-0 border-t p-0 even:bg-muted">
//             <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
//               Modest
//             </td>
//             <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
//               Satisfied
//             </td>
//           </tr>
//           <tr className="m-0 border-t p-0 even:bg-muted">
//             <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
//               Full
//             </td>
//             <td className="border px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right">
//               Ecstatic
//             </td>
//           </tr>
//         </tbody>
//       </table>
//     </div>
//   )
// }

export function List({ children }: { children: React.ReactNode }) {
  return <ul className="my-6 ml-6 list-disc [&>li]:mt-2">{children}</ul>;
}

export function Lead({ children }: { children: React.ReactNode }) {
  return <p className="text-xl text-muted-foreground">{children}</p>;
}

export function Large({ children }: { children: React.ReactNode }) {
  return <div className="text-lg font-semibold">{children}</div>;
}

export function Small({ children }: { children: React.ReactNode }) {
  return <small className="text-sm leading-none font-medium">{children}</small>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
