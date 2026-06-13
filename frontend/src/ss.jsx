function TrainingModel() {
  const [zipFile, setZipFile] = useState(null);
  const [epoch, setEpoch] = useState(10);
  const [learningRate, setLearningRate] = useState(0.0001);
  const [batchSize, setBatchSize] = useState(16);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTrain = async () => {
    const formData = new FormData();
    formData.append("dataset", zipFile);
    formData.append("epoch", epoch);
    formData.append("learning_rate", learningRate);
    formData.append("batch_size", batchSize);
  };
}