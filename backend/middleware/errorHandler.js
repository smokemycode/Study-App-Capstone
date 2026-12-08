// Sends every error back as JSON with a message, instead of an HTML crash page
// Any /api URL that no route matched
export function notFound(req, res) {
	res.status(404).json({ message: `Not found: ${req.originalUrl}` });
}

// Express knows this is the error handler because it takes 4 arguments
export function errorHandler(err, req, res, next) {
	console.error(err);
	if (err.type === "entity.parse.failed") {
		return res.status(400).json({ message: "Body is not valid JSON" });
	}
	if (err.name === "ValidationError") {
		const message = Object.values(err.errors)
			.map((e) => e.message)
			.join(". ");
		return res.status(400).json({ message });
	}
	if (err.name === "CastError") {
		return res.status(400).json({ message: "Invalid id" });
	}
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
	res.status(500).json({ message: "Something went wrong on the server" });
}
