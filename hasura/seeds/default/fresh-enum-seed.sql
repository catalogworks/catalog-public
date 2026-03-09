-- Seed the enum values
INSERT INTO playlist_types (value, description) VALUES
    ('Album', ''),
    ('EP', ''),
    ('Playlist', '')
ON CONFLICT (value) DO NOTHING;

INSERT INTO link_types (value, comment) VALUES
    ('AUDIUS', ''),
    ('SOUNDCLOUD', ''),
    ('MATTER', ''),
    ('SPOTIFY', ''),
    ('APPLE_MUSIC', ''),
    ('BANDCAMP', ''),
    ('TWITTER', ''),
    ('INSTAGRAM', ''),
    ('OTHER', ''),
    ('TIDAL', ''),
    ('YOUTUBE', ''),
    ('CATALOG', ''),
    ('FOUNDATION', ''),
    ('ZORA', ''),
    ('SUPERRARE', ''),
    ('AMPLED', ''),
    ('MIRROR', ''),
    ('CRYPTOVOXELS', ''),
    ('DECENTRALAND', ''),
    ('SYNDICATE', ''),
    ('DISCORD', '')
ON CONFLICT (value) DO NOTHING;
