import { describe, expect, it, jest } from "bun:test";
import type { Job } from "bullmq";
import type { UploadReleaseJobData } from "../src/workers/uploadReleaseWorker";
import {
  constructShortURLs,
  generatePrivateURL,
  type ShortURLStore,
} from "../src/utils/slug/constructShortURLs";
import type { EditReleaseJobData } from "../src/workers/editReleaseWorker";

// Mock for the Job object
class MockJob<T> {
  public data: T;

  constructor(data: T) {
    this.data = data;
  }

  updateData(data: T) {
    this.data = data;
  }
}

describe("constructShortURLs", () => {
  // Mock store factory
  const createMockStore = (
    releaseShortUrls: Set<string> = new Set(),
    trackShortUrls: Set<string> = new Set(),
    existingRelease: any = undefined,
  ): ShortURLStore => ({
    getReleaseInfo: async () => existingRelease,
    getTracksBySlugBatch: async () => ({
      releaseShortUrls,
      trackShortUrls,
    }),
    checkPrivateUrlConflicts: async () => new Set<string>(),
  });

  it("should construct non-conflicting short URLs for a new release", async () => {
    // Create a mock job data with a release and tracks
    const uploadJobData: UploadReleaseJobData = {
      userId: "user123",
      artist: "Test Artist",
      title: "Test Album",
      description: "Test Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          title: "Track 1",
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
        {
          title: "Track 2",
          duration: 240,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx555",
          arweaveTxIdCompressedAudio: "tx666",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const job = new MockJob<UploadReleaseJobData>(uploadJobData);

    // Use a mock store with empty sets (no conflicts)
    const store = createMockStore();

    await constructShortURLs(
      job as Job<UploadReleaseJobData>,
      { isEditing: false },
      "mock-jwt",
      store,
    );

    // Verify results
    expect(job.data.shortURL).toBe("test-album");
    expect(job.data.privateURL).toMatch(/^test-album[a-f0-9]{8}$/);
    expect(job.data.tracks[0].shortURL).toBe("track-1");
    expect(job.data.tracks[1].shortURL).toBe("track-2");
    expect(job.data.tracks[0].slug).toBeTruthy(); // Should have a timestamp
    expect(job.data.tracks[1].slug).toBeTruthy(); // Should have a timestamp
    expect(job.data.tracks[0].slug).not.toBe(job.data.tracks[0].shortURL); // slug should have timestamp, shortURL shouldn't
  });

  it("should handle conflicting short URLs for a new release", async () => {
    // Create a mock job data with a release and tracks
    const uploadJobData: UploadReleaseJobData = {
      userId: "user123",
      artist: "Test Artist",
      title: "Test Album",
      description: "Test Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          title: "Track 1",
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
        {
          title: "Track 2",
          duration: 240,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx555",
          arweaveTxIdCompressedAudio: "tx666",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const job = new MockJob<UploadReleaseJobData>(uploadJobData);

    // Use a mock store with conflicting release and track slugs
    const store = createMockStore(
      new Set(["test-album"]), // Conflicting release slug
      new Set(["track-1"]), // Conflicting track slug
    );

    // Mock Date.now to get predictable timestamps
    const originalDateNow = Date.now;
    global.Date.now = jest.fn(() => 1234567890000); // Fixed timestamp

    await constructShortURLs(
      job as unknown as Job<UploadReleaseJobData>,
      { isEditing: false },
      "mock-jwt",
      store,
    );

    // Restore Date.now
    global.Date.now = originalDateNow;

    // Verify results
    expect(job.data.shortURL).toMatch(/test-album-\d+/); // Should have timestamp
    expect(job.data.tracks[0].shortURL).not.toBe("track-1"); // Should be different due to conflict
    expect(job.data.tracks[0].shortURL).toMatch(/track-1-\d+/); // Should have timestamp
    expect(job.data.tracks[1].shortURL).toBe("track-2"); // No conflict, should be the base slug
  });

  it("should preserve existing URLs when editing and titles haven't changed", async () => {
    // Create a mock job data for editing
    const editJobData: EditReleaseJobData = {
      userId: "user123",
      releaseId: "release123",
      artist: "Test Artist",
      title: "Existing Album",
      description: "Updated Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          id: "track123",
          title: "Existing Track",
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const job = new MockJob<EditReleaseJobData>(editJobData);

    // Create mock existing release data
    const existingRelease = {
      title: "Existing Album",
      short_url: "existing-album",
      private_url: "existing-albumabcd1234",
      tracks: [
        {
          track: {
            id: "track123",
            title: "Existing Track",
            slug: "existing-track-slug",
            short_url: "existing-track",
          },
        },
      ],
    };

    // Use a mock store with the existing release
    const store = createMockStore(new Set(), new Set(), existingRelease);

    await constructShortURLs(
      job as unknown as Job<EditReleaseJobData>,
      { isEditing: true },
      "mock-jwt",
      store,
    );

    // Verify results - should preserve existing URLs
    expect(job.data.shortURL).toBe("existing-album");
    expect(job.data.privateURL).toBe("existing-albumabcd1234"); // Should preserve existing private URL
    expect(job.data.tracks[0].shortURL).toBe("existing-track");
    expect(job.data.tracks[0].slug).toBe("existing-track-slug");
  });

  it("should handle duplicate track titles within the same release", async () => {
    // Create a mock job data with duplicate track titles
    const uploadJobData: UploadReleaseJobData = {
      userId: "user123",
      artist: "Test Artist",
      title: "Test Album",
      description: "Test Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          title: "Same Title", // Duplicate title
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
        {
          title: "Same Title", // Duplicate title
          duration: 240,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx555",
          arweaveTxIdCompressedAudio: "tx666",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const job = new MockJob<UploadReleaseJobData>(uploadJobData);

    // Use a mock store with empty sets
    const store = createMockStore();

    // Mock Date.now to get predictable timestamps, but allow it to increment
    // for each call to simulate different timestamps for each track
    const originalDateNow = Date.now;
    let mockTime = 1234567890000;
    global.Date.now = jest.fn(() => {
      const result = mockTime;
      mockTime += 1000; // Increment by 1 second
      return result;
    });

    await constructShortURLs(
      job as unknown as Job<UploadReleaseJobData>,
      { isEditing: false },
      "mock-jwt",
      store,
    );

    // Restore Date.now
    global.Date.now = originalDateNow;

    // Verify results
    expect(job.data.shortURL).toBe("test-album");
    expect(job.data.tracks[0].shortURL).toBe("same-title");
    expect(job.data.tracks[1].shortURL).not.toBe("same-title"); // Should be different to avoid conflict
    expect(job.data.tracks[1].shortURL).toMatch(/same-title-\d+/); // Should have timestamp
    expect(job.data.tracks[0].shortURL).not.toBe(job.data.tracks[1].shortURL); // Should be different
  });

  it("should handle single letter track titles and ensure uniqueness", async () => {
    // Create a mock job data with single letter titles
    const uploadJobData: UploadReleaseJobData = {
      userId: "user123",
      artist: "Test Artist",
      title: "a", // Single letter release title
      description: "Test Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          title: "a", // Single letter track title
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
        {
          title: "b", // Another single letter track title
          duration: 240,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx555",
          arweaveTxIdCompressedAudio: "tx666",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const job = new MockJob<UploadReleaseJobData>(uploadJobData);

    // Use a mock store with conflicting letter "a" for track short URL
    // This simulates a situation where there's already a track with short_url "a"
    const store = createMockStore(
      new Set(), // No conflicting release URLs
      new Set(["a"]), // Conflicting track URL "a"
    );

    // Mock Date.now to get predictable timestamps
    const originalDateNow = Date.now;
    global.Date.now = jest.fn(() => 1234567890000); // Fixed timestamp

    await constructShortURLs(
      job as unknown as Job<UploadReleaseJobData>,
      { isEditing: false },
      "mock-jwt",
      store,
    );

    // Restore Date.now
    global.Date.now = originalDateNow;

    // Verify results
    expect(job.data.shortURL).toBe("a"); // Release short URL should be "a"
    expect(job.data.tracks[0].shortURL).not.toBe("a"); // Should NOT be "a" due to conflict
    expect(job.data.tracks[0].shortURL).toMatch(/a-\d+/); // Should have timestamp added
    expect(job.data.tracks[1].shortURL).toBe("b"); // No conflict for "b", should stay as is
  });

  it("should handle multiple sequential uploads with the same single letter titles", async () => {
    // This test simulates uploading multiple tracks with the same single letter title
    // in different jobs, to make sure each gets a unique short_url

    // First upload with title "a"
    const firstUploadJobData: UploadReleaseJobData = {
      userId: "user123",
      artist: "Test Artist",
      title: "First Album",
      description: "Test Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          title: "a", // Single letter track title
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const firstJob = new MockJob<UploadReleaseJobData>(firstUploadJobData);

    // Initially no conflicts
    const firstStore = createMockStore(new Set(), new Set());

    // Process first job
    await constructShortURLs(
      firstJob as unknown as Job<UploadReleaseJobData>,
      { isEditing: false },
      "mock-jwt",
      firstStore,
    );

    // Verify first job results
    expect(firstJob.data.tracks[0].shortURL).toBe("a");

    // Now simulate second upload with the same single letter title
    const secondUploadJobData: UploadReleaseJobData = {
      userId: "user123",
      artist: "Test Artist",
      title: "Second Album",
      description: "Test Description",
      releaseDate: "2023-05-01",
      artworkMimeType: "image/jpeg",
      artworkTxId: "tx123",
      isDev: false,
      tracks: [
        {
          title: "a", // Same single letter track title as before
          duration: 180,
          mimeType: "audio/wav",
          arweaveTxIdLosslessAudio: "tx456",
          arweaveTxIdCompressedAudio: "tx789",
          tags: [],
          price: 1.99,
          collaborators: [],
        },
      ],
      tags: [],
      type: "Album",
      price: 9.99,
      releaseVisibility: "Public",
      collaborators: [],
    };

    const secondJob = new MockJob<UploadReleaseJobData>(secondUploadJobData);

    // Now there's a conflict because the first job created a track with short_url "a"
    const secondStore = createMockStore(
      new Set(),
      new Set(["a"]), // Now "a" is already taken
    );

    // Mock Date.now for predictable result
    const originalDateNow = Date.now;
    global.Date.now = jest.fn(() => 1234567890000);

    // Process second job
    await constructShortURLs(
      secondJob as unknown as Job<UploadReleaseJobData>,
      { isEditing: false },
      "mock-jwt",
      secondStore,
    );

    // Restore Date.now
    global.Date.now = originalDateNow;

    // Verify second job results
    expect(secondJob.data.tracks[0].shortURL).not.toBe("a"); // Should not be "a" due to conflict
    expect(secondJob.data.tracks[0].shortURL).toMatch(/a-\d+/); // Should have timestamp added
  });
});

describe("generatePrivateURL", () => {
  const createMockStoreForPrivateURL = (
    conflictingPrivateUrls: Set<string> = new Set(),
  ): ShortURLStore => ({
    getReleaseInfo: async () => undefined,
    getTracksBySlugBatch: async () => ({
      releaseShortUrls: new Set(),
      trackShortUrls: new Set(),
    }),
    checkPrivateUrlConflicts: async (privateUrls: string[]) => {
      return new Set(
        privateUrls.filter((url) => conflictingPrivateUrls.has(url)),
      );
    },
  });

  it("should generate a private URL with random suffix", async () => {
    const shortUrl = "test-album";
    const userId = "user123";
    const store = createMockStoreForPrivateURL();

    const privateUrl = await generatePrivateURL(shortUrl, userId, store);

    expect(privateUrl).toMatch(/^test-album[a-f0-9]{8}$/);
    expect(privateUrl.length).toBe(shortUrl.length + 8);
  });

  it("should generate different private URLs on subsequent calls", async () => {
    const shortUrl = "test-album";
    const userId = "user123";
    const store = createMockStoreForPrivateURL();

    const privateUrl1 = await generatePrivateURL(shortUrl, userId, store);
    const privateUrl2 = await generatePrivateURL(shortUrl, userId, store);

    expect(privateUrl1).not.toBe(privateUrl2);
    expect(privateUrl1).toMatch(/^test-album[a-f0-9]{8}$/);
    expect(privateUrl2).toMatch(/^test-album[a-f0-9]{8}$/);
  });

  it("should avoid conflicts with existing private URLs in database", async () => {
    const shortUrl = "test-album";
    const userId = "user123";

    // Mock a database conflict - first generated URL conflicts, second doesn't
    let callCount = 0;
    const store: ShortURLStore = {
      getReleaseInfo: async () => undefined,
      getTracksBySlugBatch: async () => ({
        releaseShortUrls: new Set(),
        trackShortUrls: new Set(),
      }),
      checkPrivateUrlConflicts: async (privateUrls: string[]) => {
        callCount++;
        if (callCount === 1) {
          // First call: simulate conflict
          return new Set(privateUrls);
        }
        // Second call: no conflict
        return new Set();
      },
    };

    const privateUrl = await generatePrivateURL(shortUrl, userId, store);

    expect(privateUrl).toMatch(/^test-album[a-f0-9]{8}$/);
    expect(callCount).toBe(2); // Should have tried twice
  });

  it("should avoid conflicts with existing private URLs in current batch", async () => {
    const shortUrl = "test-album";
    const userId = "user123";
    const store = createMockStoreForPrivateURL();
    const existingPrivateUrls = new Set<string>();

    // Generate first private URL
    const privateUrl1 = await generatePrivateURL(
      shortUrl,
      userId,
      store,
      existingPrivateUrls,
    );
    existingPrivateUrls.add(privateUrl1);

    // Generate second private URL - should be different from first
    const privateUrl2 = await generatePrivateURL(
      shortUrl,
      userId,
      store,
      existingPrivateUrls,
    );

    expect(privateUrl1).not.toBe(privateUrl2);
    expect(privateUrl1).toMatch(/^test-album[a-f0-9]{8}$/);
    expect(privateUrl2).toMatch(/^test-album[a-f0-9]{8}$/);
  });

  it("should fall back to timestamp when max attempts reached", async () => {
    const shortUrl = "test-album";
    const userId = "user123";

    // Mock that all attempts result in conflicts
    const store: ShortURLStore = {
      getReleaseInfo: async () => undefined,
      getTracksBySlugBatch: async () => ({
        releaseShortUrls: new Set(),
        trackShortUrls: new Set(),
      }),
      checkPrivateUrlConflicts: async (privateUrls: string[]) => {
        // Always return conflict
        return new Set(privateUrls);
      },
    };

    // Mock Date.now for predictable timestamp
    const originalDateNow = Date.now;
    global.Date.now = jest.fn(() => 1234567890000);

    const privateUrl = await generatePrivateURL(shortUrl, userId, store);

    // Restore Date.now
    global.Date.now = originalDateNow;

    // Should fall back to timestamp
    expect(privateUrl).toBe("test-album1234567890");
  });

  it("should work with single letter short URLs", async () => {
    const shortUrl = "a";
    const userId = "user123";
    const store = createMockStoreForPrivateURL();

    const privateUrl = await generatePrivateURL(shortUrl, userId, store);

    expect(privateUrl).toMatch(/^a[a-f0-9]{8}$/);
    expect(privateUrl.length).toBe(9); // "a" + 8 character suffix
  });

  it("should work with hyphenated short URLs", async () => {
    const shortUrl = "test-album-name";
    const userId = "user123";
    const store = createMockStoreForPrivateURL();

    const privateUrl = await generatePrivateURL(shortUrl, userId, store);

    expect(privateUrl).toMatch(/^test-album-name[a-f0-9]{8}$/);
    expect(privateUrl.length).toBe(shortUrl.length + 8);
  });
});
