import type { Ref } from "react";
import type { Receipt } from "../types";
import { calculateLineAmount, formatInr } from "../lib/receipt";

/** Clean, editable artwork based on the supplied AN Filling Station paper memo. */
export function AnReceiptSvg({ receipt, svgRef }: {
  receipt: Extract<Receipt, { templateId: "an" }>;
  svgRef?: Ref<SVGSVGElement>;
}) {
  const date = receipt.date ? receipt.date.split("-").reverse().join("/") : "";
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width="130mm" height="150mm"
      viewBox="0 0 1300 1500" role="img" aria-label={`AN Filling Station receipt ${receipt.receiptNumber || "preview"}`}
      style={{ background: "#fff", color: "#171717", fontFamily: "Helvetica" }}>
      <defs>
        <clipPath id="an-number"><rect x="220" y="445" width="660" height="70" /></clipPath>
        <clipPath id="an-customer"><rect x="375" y="515" width="510" height="65" /></clipPath>
        <clipPath id="an-vehicle"><rect x="340" y="1230" width="930" height="65" /></clipPath>
        <clipPath id="an-particulars"><rect x="25" y="735" width="405" height="470" /></clipPath>
        <clipPath id="an-quantity"><rect x="450" y="735" width="255" height="470" /></clipPath>
        <clipPath id="an-rate"><rect x="725" y="735" width="180" height="470" /></clipPath>
        <clipPath id="an-amount"><rect x="930" y="735" width="225" height="470" /></clipPath>
      </defs>
      <rect width="1300" height="1500" fill="#fff" />
      <g fill="none" stroke="#171717" strokeWidth="5">
        <rect x="8" y="8" width="1284" height="1484" />
        {[590, 715, 1220, 1310].map(y => <path key={y} d={`M8 ${y} H1292`} />)}
        {[445, 720, 920].map(x => <path key={x} d={`M${x} 590 V1220`} />)}
        <path d="M1165 715 V1220" />
      </g>
      <g fill="#171717">
        <text x="35" y="80" fontSize="48">GST No. : 06ABWFA8254B2Z9</text>
        <image href="/an-jio-bp.png" x="30" y="165" width="210" height="120" aria-label="Jio BP logo from supplied memo" />
        <text x="285" y="177" fontFamily="Times" fontSize="72" fontWeight="bold">A N FILLING STATION</text>
        <text x="790" y="240" textAnchor="middle" fontSize="34" fontWeight="bold">(DEALER OF JIO BP MOBILITY PVT. LTD.)</text>
        <text x="785" y="305" textAnchor="middle" fontSize="36" fontWeight="bold">75 Mtr. Road, Near A.M.D. City, Vill. Ghatal</text>
        <text x="760" y="355" textAnchor="middle" fontSize="31" fontWeight="bold">Maheniawas, Dharuhera, Distt. Rewari (Haryana) 123106</text>
        <text x="650" y="425" textAnchor="middle" fontSize="57" fontWeight="bold">CASH MEMO</text>
        <text x="40" y="490" fontSize="46" fontStyle="italic" fontWeight="bold">Sr.No.</text>
        <text x="230" y="495" fontSize="44" clipPath="url(#an-number)">{receipt.receiptNumber}</text>
        <text x="40" y="560" fontSize="38" fontWeight="bold">Customer Name :</text>
        <text x="380" y="560" fontSize="34" clipPath="url(#an-customer)">{receipt.customerName}</text>
        <text x="915" y="560" fontSize="38" fontWeight="bold">Date :</text>
        <text x="1040" y="560" fontSize="34">{date}</text>
        <g fontSize="46" fontWeight="bold" textAnchor="middle">
          <text x="225" y="667" fontSize="43">PARTICULARS</text>
          <text x="582" y="645">QTY.</text><text x="582" y="698">(Ltr.)</text>
          <text x="820" y="675">RATE</text>
          <text x="1105" y="645">AMOUNT</text>
          <text x="1050" y="698">Rs.</text><text x="1225" y="698">P.</text>
        </g>
        {receipt.items.slice(0, 6).map((item, index) => {
          const y = 785 + index * 76;
          const amount = calculateLineAmount(item);
          const hasAmount = item.useManualAmount ? Boolean(item.manualAmount) : Boolean(item.quantity || item.rate);
          const paise = Math.round(amount * 100);
          return <g key={item.id} fontSize="32">
            <text x="28" y={y} clipPath="url(#an-particulars)">{item.particulars}</text>
            <text x="580" y={y} textAnchor="middle" clipPath="url(#an-quantity)">{item.quantity}</text>
            <text x="815" y={y} textAnchor="middle" clipPath="url(#an-rate)">{item.rate ? formatInr(Number(item.rate)) : ""}</text>
            <text x="1148" y={y} textAnchor="end" clipPath="url(#an-amount)">{hasAmount ? new Intl.NumberFormat("en-IN").format(Math.trunc(paise / 100)) : ""}</text>
            <text x="1225" y={y} textAnchor="middle">{hasAmount ? String(Math.abs(paise % 100)).padStart(2, "0") : ""}</text>
          </g>;
        })}
        <text x="40" y="1280" fontSize="46" fontWeight="bold">Vehicle No.</text>
        <text x="345" y="1280" fontSize="38" clipPath="url(#an-vehicle)">{receipt.vehicleNumber.toUpperCase()}</text>
        <text x="1260" y="1360" textAnchor="end" fontFamily="Times" fontSize="38" fontWeight="bold">For-A N FILLING STATION</text>
        <text x="30" y="1470" fontSize="49" fontWeight="bold">E.&amp;O.E</text>
        <text x="1260" y="1470" textAnchor="end" fontFamily="Times" fontSize="40" fontWeight="bold">Sign.</text>
      </g>
    </svg>
  );
}
