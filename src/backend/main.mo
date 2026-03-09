import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Iter "mo:core/Iter";

actor {
  type BikeComponent = {
    id : Nat;
    name : Text;
    weight : Nat;
    friction : Nat;
    material : Text;
    texture : Text;
    color : Text;
    windResistance : Nat;
    durability : Nat;
    designCSS : Text;
    attachmentPoints : Nat;
    alignment : Nat;
    maintenanceInterval : Nat;
    modularity : Nat;
    impactAbsorption : Nat;
    aerodynamics : Nat;
    balance : Nat;
    reinforcement : Text;
    geometry : Text;
  };

  type BikeAssembly = {
    id : Nat;
    name : Text;
    weight : Nat;
    components : [BikeComponent];
    frameType : Text;
    frameMaterial : Text;
    overallFriction : Nat;
    shape : Text;
    aerodynamicProfile : Text;
    structuralIntegrity : Nat;
    designComplexity : Text;
    ergonomicFeatures : Text;
    modularityLevel : Nat;
    coreCSS : Text;
    balanceRating : Nat;
    reinforcementStructures : Text;
    maintenanceSchedule : Text;
  };

  type UserCustomization = {
    userId : Nat;
    theme : Text;
    colorScheme : Text;
    savedLayouts : [Text];
    lastModified : Int;
    aerodynamicOptimizations : [Text];
    designHistory : [BikeComponent];
    ergonomicPreferences : Text;
    performanceSettings : Text;
    safetyFeatures : Text;
    stylePreferences : Text;
    materialPreferences : [Text];
    savedCSS : [Text];
    customLogos : [Text];
    personalizationLevel : Nat;
    inventory : [BikeComponent];
    preferredBrands : [Text];
    warrantyInfo : [Text];
  };

  type RaceParams = {
    defaultWindSpeed : Nat;
    defaultTemperature : Nat;
    defaultHumidity : Nat;
    minRaceLength : Nat;
    maxRaceLength : Nat;
    standardRaceType : Text;
    trackWidth : Nat;
    turnRadius : Nat;
    maxElevation : Nat;
    minElevation : Nat;
    startGridPositions : Nat;
    defaultLighting : Text;
    safetyRegulations : [Text];
    checkpointCount : Nat;
    defaultSurfaceMaterial : Text;
  };

  type Track = {
    trackId : Nat;
    name : Text;
    defaultWeather : Text;
    standardLapCount : Nat;
    typicalWindSpeed : Nat;
    averageSurfaceFriction : Nat;
    defaultRaceTypes : [Text];
    surfaceMaterial : Text;
    defaultTrackWidth : Nat;
    elevationRange : (Nat, Nat);
    standardObstacleTypes : [Text];
    optimalTireTypes : [Text];
    recommendedMaintainanceSchedule : Text;
  };

  type RaceSettings = {
    raceId : Nat;
    userId : Nat;
    trackId : Nat;
    length : Nat;
    laps : Nat;
    raceType : Text;
    vehicleClass : Text;
    weatherConditions : Text;
    temperature : Nat;
    windSpeed : Nat;
    humidity : Nat;
    surfaceFriction : Nat;
    elevationChanges : [(Nat, Nat)];
    obstacleTypes : [Text];
    tirePreferences : Text;
    safetyRequirements : [Text];
    lightingConditions : Text;
    rewardStructure : Text;
    timeOfDay : Text;
    trackWidth : Nat;
    turnRadius : Nat;
    startGridPositions : Nat;
    elevationLimits : (Nat, Nat);
  };

  type FullRaceConfiguration = {
    raceParams : RaceParams;
    track : Track;
    raceSettings : RaceSettings;
  };

  let raceSettingsStore = Map.empty<Text, (Text, Int, FullRaceConfiguration)>();

  // Store race settings with name and timestamp
  public shared ({ caller }) func saveRaceSettings(name : Text, config : FullRaceConfiguration) : async () {
    let timestamp = Time.now();
    raceSettingsStore.add(name, (name, timestamp, config));
  };

  // Load race settings by name
  public query ({ caller }) func loadRaceSettings(name : Text) : async ?FullRaceConfiguration {
    switch (raceSettingsStore.get(name)) {
      case (null) { null };
      case (?(_, _, config)) { ?config };
    };
  };

  // List all saved race settings with metadata
  public query ({ caller }) func listSavedRaceSettings() : async [(Text, Int)] {
    raceSettingsStore.entries().map(func((k, v)) { (v.0, v.1) }).toArray();
  };

  // Delete race settings by name
  public shared ({ caller }) func deleteRaceSettings(name : Text) : async Bool {
    if (raceSettingsStore.containsKey(name)) {
      raceSettingsStore.remove(name);
      true;
    } else {
      false;
    };
  };
};
