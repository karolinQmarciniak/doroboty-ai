import sheets from "@/app/icon.svg";

export function BrandMark() {
  return <img className="paper-mark" src={sheets} alt="" width={34} height={29} />;
}

export function PaperMotif() {
  return (
    <span className="paper-motif" aria-hidden="true">
      <i className="paper-back" />
      <i className="paper-front" />
      <i className="paper-seal">✦</i>
    </span>
  );
}
