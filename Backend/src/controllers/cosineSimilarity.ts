/**
 * Calculate the cosine similarity between two embedding vectors.
 * The result is in the range [-1, 1]; a zero vector has no direction, so
 * its similarity is defined here as 0.
 */
const cosineSimilarity = (
    vectorA: readonly number[],
    vectorB: readonly number[],
  ): number => {
    if (vectorA.length !== vectorB.length) {
      throw new RangeError(
        `Embedding dimensions must match (received ${vectorA.length} and ${vectorB.length})`,
      );
    }
  
    if (vectorA.length === 0) {
      return 0;
    }
  
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
  
    for (let i = 0; i < vectorA.length; i += 1) {
      const valueA = vectorA[i];
      const valueB = vectorB[i];
  
      if (!Number.isFinite(valueA) || !Number.isFinite(valueB)) {
        throw new TypeError("Embedding vectors must contain only finite numbers");
      }
  
      dotProduct += valueA * valueB;
      magnitudeA += valueA * valueA;
      magnitudeB += valueB * valueB;
    }
  
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
  
    return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
  };
  
  export default cosineSimilarity;