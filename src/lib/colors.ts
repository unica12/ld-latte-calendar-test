function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash)
  }
  return Math.abs(hash)
}

export function meetingColor(firstParticipantId: string): {
  backgroundColor: string
  borderColor: string
} {
  const hue = hashString(firstParticipantId) % 360
  return {
    backgroundColor: `hsl(${hue}, 65%, 92%)`,
    borderColor: `hsl(${hue}, 45%, 75%)`,
  }
}
