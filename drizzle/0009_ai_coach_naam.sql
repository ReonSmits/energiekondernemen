-- De digitale coach heet voortaan AI Energiek Ondernemen coach. Een zelf gekozen andere naam blijft staan.
UPDATE "settings" SET "value" = 'AI Energiek Ondernemen coach', "updated_at" = now() WHERE "key" = 'coach_name' AND "value" = 'Digitale Norman';
