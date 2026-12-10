export const timedGpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="trail-tools-test" xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1">
  <wpt lat="30.05" lon="119"><name>溪边站</name></wpt>
  <trk><name>青溪验收赛道</name><trkseg>
    <trkpt lat="30" lon="119"><ele>120</ele><time>2026-12-10T00:00:00Z</time></trkpt>
    <trkpt lat="30.05" lon="119"><ele>290</ele><time>2026-12-10T01:00:00Z</time>
      <extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>151</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions>
    </trkpt>
    <trkpt lat="30.1" lon="119"><ele>200</ele><time>2026-12-10T03:00:00Z</time></trkpt>
  </trkseg></trk>
</gpx>`;

export const timedTcx = `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
  <Activities><Activity Sport="Running"><Id>2026-12-10T00:00:00Z</Id>
    <Lap StartTime="2026-12-10T00:00:00Z">
      <TotalTimeSeconds>10200</TotalTimeSeconds><DistanceMeters>11500</DistanceMeters>
      <Calories>1240</Calories><AverageHeartRateBpm><Value>144</Value></AverageHeartRateBpm>
      <Track>
        <Trackpoint><Time>2026-12-10T00:00:00Z</Time><AltitudeMeters>100</AltitudeMeters></Trackpoint>
        <Trackpoint><Time>2026-12-10T02:55:00Z</Time><AltitudeMeters>280</AltitudeMeters></Trackpoint>
      </Track>
    </Lap>
  </Activity></Activities>
</TrainingCenterDatabase>`;
