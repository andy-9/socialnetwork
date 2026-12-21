const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const fs = require("fs");

let secrets;
if (process.env.NODE_ENV == "production") {
  secrets = process.env;
} else {
  try {
    secrets = require("./secrets");
  } catch (err) {
    secrets = process.env;
  }
}

const BUCKET = "socialnetwork-744456781438-eu-central-1-an";

const s3 = new S3Client({
  region: "eu-central-1",
  credentials:
    secrets.AWS_KEY && secrets.AWS_SECRET
      ? {
        accessKeyId: secrets.AWS_KEY,
        secretAccessKey: secrets.AWS_SECRET,
      }
      : undefined,
});

exports.upload = (req, res, next) => {
  if (!req.file) {
    console.error("s3.js: req.file isn't there");
    return res.sendStatus(500);
  }

  const { filename, mimetype, size, path } = req.file;

  s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: filename,
      Body: fs.createReadStream(path),
      ContentType: mimetype,
      ContentLength: size,
    }),
  )
    .then(() => {
      next();
      fs.unlink(path, () => {});
    })
    .catch((err) => {
      console.error("CATCH in s3.js in upload put object in s3.js:", err);
      res.sendStatus(500);
    });
};

exports.download = (req, res) => {
  const key = req.params.key;
  if (!key) {
    return res.sendStatus(400);
  }

  s3.send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }),
  )
    .then((data) => {
      if (data.ContentType) {
        res.setHeader("Content-Type", data.ContentType);
      }
      if (data.ContentLength) {
        res.setHeader("Content-Length", data.ContentLength);
      }
      res.setHeader("Cache-Control", "public, max-age=86400");
      data.Body.pipe(res);
    })
    .catch((err) => {
      if (err.name === "NoSuchKey" || err.$metadata?.httpStatusCode === 404) {
        return res.sendStatus(404);
      }
      console.error("CATCH in s3.js in download get object:", err);
      res.sendStatus(500);
    });
};
