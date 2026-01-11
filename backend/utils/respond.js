export default function respond(res, result) {
  if (result.error) return res.status(400).json({ error: result.error });
  return res.json(result);
}
