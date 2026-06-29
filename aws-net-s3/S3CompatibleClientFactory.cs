using Amazon;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;

namespace Storage.Internal
{
    /// <summary>
    /// Builds an S3 client pointed at our self-hosted, S3-compatible object
    /// store exposed through an internal VPC endpoint.
    /// </summary>
    public static class S3CompatibleClientFactory
    {
        private const string EndpointUrl = "https://objects.internal.example-corp.net";

        public static IAmazonS3 Create()
        {
            var accessKey = Environment.GetEnvironmentVariable("OBJECT_STORE_ACCESS_KEY");
            var secretKey = Environment.GetEnvironmentVariable("OBJECT_STORE_SECRET_KEY");

            var credentials = new BasicAWSCredentials(accessKey, secretKey);

            var config = new AmazonS3Config
            {
                ServiceURL = EndpointUrl,
                ForcePathStyle = true,
            };

            return new AmazonS3Client(credentials, config);
        }

        public static async Task<string> GetObjectTextAsync(string bucket, string key)
        {
            using var client = Create();

            var response = await client.GetObjectAsync(new GetObjectRequest
            {
                BucketName = bucket,
                Key = key,
            });

            using var reader = new StreamReader(response.ResponseStream);
            return await reader.ReadToEndAsync();
        }
    }
}
