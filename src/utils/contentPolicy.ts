const DISALLOWED_HUMAN_PATTERN =
  /\b(human|humans|people|person|persons|portrait|portraits|selfie|selfies|headshot|headshots|mannequin|mannequins|influencer|influencers|celebrity|celebrities|actor|actors|actress|actresses|human\s+face|human\s+faces|human\s+body|human\s+bodies|human\s+model|fashion\s+model|a\s+man|a\s+woman|a\s+boy|a\s+girl|a\s+child|a\s+baby|a\s+kid|a\s+person)\b/i;

export const NO_HUMANS_POLICY_MESSAGE =
  'Imagine It! generates physical products and commercial scenes only — humans, people, faces, and portraits are not generated.';

export function containsHumanGenerationRequest(...fields: Array<string | undefined>): boolean {
  const combined = fields.filter(Boolean).join(' ');
  return DISALLOWED_HUMAN_PATTERN.test(combined);
}
