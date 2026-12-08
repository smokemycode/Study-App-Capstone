// Lets the study guide router accept one PDF file upload
import multer from "multer";

// Keeps an uploaded PDF in memory with a 10mb size limit.
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1},
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    const err =new Error('Only PDF files can be uploaded.');
    err.status = 400;
    cb(err);
  },
});

// Accepts one optional file in the "pdf" form field and turns multer's errors into friendly { message } responses.
export function uploadPdf(req, res, next) {
  pdfUpload.single('pdf')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      err.status = 400;
      if (err.code === 'LIMIT_FILE_SIZE') err.message = 'PDFs must be 10 MB or smaller.';
    }
    next(err);
  });
}