export type HotspotId = 'head' | 'heart' | 'lungs' | 'elbow' | 'abdomen' | 'knee'

/** What a glowing point on the x-ray figure says when hovered or tapped. */
export interface Hotspot {
  id: HotspotId
  /** Body area, e.g. "Heart". */
  area: string
  /** Linked measurement, e.g. "Heart rate". */
  metric: string
  /** Display value with unit, e.g. "70 bpm". */
  value: string
  status: 'in' | 'high' | 'low'
}
