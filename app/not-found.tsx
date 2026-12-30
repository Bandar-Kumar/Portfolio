import Link from "next/link";
export default function NotFound() {
  return (
    <section data-view="arrival" className="scene">
      <div className="col"><h1>Nothing at these coordinates</h1><p>This page doesn&rsquo;t exist or has moved.</p><p className="actions"><Link className="begin" href="/">Return home</Link></p></div>
    </section>
  );
}
