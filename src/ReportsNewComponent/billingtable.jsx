import { Calendar } from "lucide-react";
import "../ReportsNewComponent/designbillingreport.css";

const BillingTable = ({
  showTable,
  tableLoading,
  billingData,
  getServiceDescriptionsByModule,
  billingTotals,
  displayValue,
  getFabricationValuesForDesc,
  getFabricationRaNoForDesc,
  getErectionValuesForDesc,
  getErectionRaNoForDesc,
  getAlignmentValuesForDesc,
  getAlignmentRaNoForDesc,
  getPaintingValuesForDesc,
  getPaintingRaNoForDesc,
}) => {
  const { fabricationDescs, erectionDescs, alignmentDescs, paintingDescs, prefabDescs } = getServiceDescriptionsByModule();

  return (
    <div className="billing_lotus_koala_terran">
      {tableLoading ? (
        <div className="billing_lotus_octopus_terran">
          <div className="billing_lotus_jellyfish_terran"></div>
          <span>Loading data...</span>
        </div>
      ) : (
        <>
          <div className="billing_lotus_kangaroo_terran_table">
            <table className="billing_lotus_koala_lition_table">
              <thead>
                <tr>
                  <th colSpan="4" className="billing_lotus_service_header_terran">
                    <span>DESCRIPTION</span>
                  </th>
                  {fabricationDescs.map((desc) => (
                    <th colSpan="7" key={`fab-${desc}`} className="billing_lotus_service_header_terran">
                      <span>{desc.toUpperCase()}</span>
                    </th>
                  ))}
                  {erectionDescs.map((desc) => (
                    <th colSpan="7" key={`ere-${desc}`} className="billing_lotus_service_header_terran">
                      <span>{desc.toUpperCase()}</span>
                    </th>
                  ))}
                  {alignmentDescs.map((desc) => (
                    <th colSpan="7" key={`ali-${desc}`} className="billing_lotus_service_header_terran">
                      <span>{desc.toUpperCase()}</span>
                    </th>
                  ))}
                  {paintingDescs.map((desc) => (
                    <th colSpan="7" key={`paint-${desc}`} className="billing_lotus_service_header_terran">
                      <span>{desc.toUpperCase()}</span>
                    </th>
                  ))}
                  {prefabDescs.map((desc) => (
                    <th colSpan="7" key={`prefab-${desc}`} className="billing_lotus_service_header_terran">
                      <span>{desc.toUpperCase()}</span>
                    </th>
                  ))}
                </tr>
                <tr>
                  <th rowSpan="2" className="billing-sno">S No</th>
                  <th rowSpan="2" className="billing-drawing">Drawing No</th>
                  <th rowSpan="2" className="billing-mark">Mark No</th>
                  <th rowSpan="2" className="billing-indv">Indv Wgt</th>
                  {[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs, ...prefabDescs].map(() => (
                    <>
                      <th colSpan="2" className="billing_lotus_service_header_terran">
                        <span>Upto Previous</span>
                      </th>
                      <th colSpan="2" className="billing_lotus_service_header_terran">
                        <span>Present</span>
                      </th>
                      <th colSpan="2" className="billing_lotus_service_header_terran">
                        <span>Cumulative</span>
                      </th>
                      <th rowSpan="2" className="billing-ra">RA NO</th>
                    </>
                  ))}
                </tr>
                <tr className="billing-subheader-row">
                  {[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs, ...prefabDescs].map(() => (
                    <>
                      <th className="billing-subheader">Qty</th>
                      <th className="billing-subheader">Total Wgt</th>
                      <th className="billing-subheader">Qty</th>
                      <th className="billing-subheader">Total Wgt</th>
                      <th className="billing-subheader">Qty</th>
                      <th className="billing-subheader">Total Wgt</th>
                    </>
                  ))}
                </tr>
              </thead>
              <tbody>
                {billingData.length > 0 ? (
                  <>
                    {billingData.map((row) => (
                      <tr key={row.sNo} className="billing-data-row billing_lotus_data_row_hover">
                        <td className="billing-sno" style={{ color: "#111111" }}>{row.sNo}</td>
                        <td className="billing-drawing" style={{ color: "#111111" }}>{row.drawingNo || "-"}</td>
                        <td className="billing-mark" style={{ color: "#111111" }}>{row.markNo || "-"}</td>
                        <td className="billing-indv" style={{ color: "#111111" }}>{displayValue(row.itemWeight)}</td>

                        {fabricationDescs.map((desc) => (
                          <>
                            <td>{displayValue(getFabricationValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{displayValue(getFabricationValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{displayValue(getFabricationValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{displayValue(getFabricationValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{displayValue(getFabricationValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{displayValue(getFabricationValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getFabricationRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {erectionDescs.map((desc) => (
                          <>
                            <td>{displayValue(getErectionValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{displayValue(getErectionValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{displayValue(getErectionValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{displayValue(getErectionValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{displayValue(getErectionValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{displayValue(getErectionValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getErectionRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {alignmentDescs.map((desc) => (
                          <>
                            <td>{displayValue(getAlignmentValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{displayValue(getAlignmentValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{displayValue(getAlignmentValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{displayValue(getAlignmentValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{displayValue(getAlignmentValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{displayValue(getAlignmentValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getAlignmentRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {paintingDescs.map((desc) => (
                          <>
                            <td>{displayValue(getPaintingValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{displayValue(getPaintingValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{displayValue(getPaintingValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{displayValue(getPaintingValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{displayValue(getPaintingValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{displayValue(getPaintingValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getPaintingRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {prefabDescs.map(() => (
                          <>
                            <td>{displayValue(row.prefabUptoPreviousQty)}</td>
                            <td>{displayValue(row.prefabUptoPreviousTotalWgt)}</td>
                            <td>{displayValue(row.prefabPresentQty)}</td>
                            <td>{displayValue(row.prefabPresentTotalWgt)}</td>
                            <td>{displayValue(row.prefabCumulativeQty)}</td>
                            <td>{displayValue(row.prefabCumulativeTotalWgt)}</td>
                            <td>{row.prefabRaNo}</td>
                          </>
                        ))}
                      </tr>
                    ))}
                   <tr className="billing-total-row">
  <td colSpan="4"><strong>TOTAL</strong></td>

  {[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs].map((desc) => {
    const t = billingTotals[desc] || {
      uptoPreviousQty: 0,
      uptoPreviousTotalWgt: 0,
      presentQty: 0,
      presentTotalWgt: 0,
      cumulativeQty: 0,
      cumulativeTotalWgt: 0,
    };
    return (
      <>
        <td><strong>{displayValue(t.uptoPreviousQty)}</strong></td>
        <td><strong>{displayValue(t.uptoPreviousTotalWgt)}</strong></td>
        <td><strong>{displayValue(t.presentQty)}</strong></td>
        <td><strong>{displayValue(t.presentTotalWgt)}</strong></td>
        <td><strong>{displayValue(t.cumulativeQty)}</strong></td>
        <td><strong>{displayValue(t.cumulativeTotalWgt)}</strong></td>
        <td>-</td>
      </>
    );
  })}

  {prefabDescs.map(() => (
    <>
      <td><strong>{displayValue(billingTotals.prefabUptoPreviousQty || 0)}</strong></td>
      <td><strong>{displayValue((billingTotals.prefabUptoPreviousWeight || 0).toFixed(3))}</strong></td>
      <td><strong>{displayValue(billingTotals.prefabPresentQty || 0)}</strong></td>
      <td><strong>{displayValue((billingTotals.prefabPresentWeight || 0).toFixed(3))}</strong></td>
      <td><strong>{displayValue(billingTotals.prefabCumulativeQty || 0)}</strong></td>
      <td><strong>{displayValue((billingTotals.prefabCumulativeWeight || 0).toFixed(3))}</strong></td>
      <td>-</td>
    </>
  ))}
</tr>
                  </>
                ) : (
                  <tr>
                    <td colSpan={4 + (fabricationDescs.length + erectionDescs.length + alignmentDescs.length + paintingDescs.length + prefabDescs.length) * 7}
                      className="billing_lotus_panda_terran">
                      <div className="billing_lotus_flamingo_terran">
                        <Calendar className="billing_lotus_peacock_terran" />
                        <span>No data available. Please check your selections and try again.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default BillingTable;









