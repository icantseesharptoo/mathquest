# Handwriting model for the ✍️ Write tab

`encoder.onnx` and `decoder.onnx` are [Pix2Text-MFR 1.5](https://huggingface.co/breezedeus/pix2text-mfr-1.5) by breezedeus (MIT licence), a TrOCR model that reads a picture of one line of maths (handwritten or printed) and writes it as LaTeX. The weights were quantised to 8 bits (onnxruntime `quantize_dynamic`, QUInt8), so they are 31 MB instead of 120 MB and read the same in tests. `vocab.json` is the model's token list (from its `tokenizer.json`).

The site runs the model in the browser with [onnxruntime-web](https://onnxruntime.ai) (loaded from jsDelivr); no handwriting leaves the computer.
