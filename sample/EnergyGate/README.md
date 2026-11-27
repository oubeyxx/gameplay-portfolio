# Energy Gate

An AI-assisted gameplay sample prepared for Oubey Jelloul’s portfolio. This source-only Unreal Engine 5 runtime plugin adds a component for a single-player gate with two charge sockets.

## Play rule

The player can charge A or B first. The gate opens when both sockets are charged. Touching a charged socket again leaves the gate as it was. Reset clears both sockets and closes the gate so another run can start.

| Inputs from a fresh gate | Final state | Change notifications |
| --- | --- | --- |
| A, A | A lit, door closed | 1 |
| B, A | Both lit, door open | 2 |
| A, B, B | Both lit, door open | 2 |
| B, reset, reset | Both dark, door closed | 2 |

## Read the implementation

- [State rules](Source/EnergyGate/Public/EnergyGateState.h) store one Boolean per socket. The gate derives its unlocked state from both values, so a reset cannot leave a stale unlocked flag.
- [Blueprint interface](Source/EnergyGate/Public/EnergyGateComponent.h) exposes two commands, a snapshot query and one change event. The snapshot carries both socket states and the derived door state.
- [Component implementation](Source/EnergyGate/Private/EnergyGateComponent.cpp) broadcasts once after a successful mutation. The component disables ticking. De-duplicating at the state boundary also protects callers that use keyboard input, overlap events or scripted triggers.

## Try it in a UE5 C++ project

1. Close the editor. Extract the archive into your project's `Plugins` directory. The descriptor should be at `Plugins/EnergyGate/EnergyGate.uplugin`. Create the `Plugins` directory if needed.
2. Regenerate project files and build the project's Development Editor target with the C++ toolchain for your UE5 version. Open the project. Under **Edit → Plugins**, enable **Energy Gate** and restart if prompted.
3. Create an Actor Blueprint called `BP_EnergyGate`. Add the **Energy Gate** component, two box collision components for A and B, a visible door mesh with blocking collision, and two indicator meshes. Place the Actor in a playable level. Set the boxes to overlap the player pawn and enable overlap generation on both sides.
4. On each box's **On Component Begin Overlap**, compare **Other Actor** with **Get Player Pawn** at index 0. On a match call **Charge Socket** on the gate component with the corresponding socket, A or B.
5. Create a Blueprint function `ApplyGateState` with an **Energy Gate Snapshot** input. Break the struct and set each indicator from its charge flag. When **Unlocked** is true, hide the door mesh and set its collision to **No Collision**. When false, show the door mesh and restore its initial blocking collision.
6. Bind **On Gate Changed** to an event that calls `ApplyGateState`. At **Begin Play**, call **Get Gate Snapshot** once and pass it to the same function to initialize the visuals. Call **Reset Gate** from a reset interaction and walk through the socket triggers again.

The project supplies the geometry, level, collision, pawn and Blueprint wiring. Progress belongs to one component instance for one play session. The sample targets local gameplay and keeps all mutations on the game thread.

## Debug review

A tempting implementation increments an integer each time a trigger receives a player overlap. To reproduce the fault, enter A, exit and enter A again before approaching B. A counter reaches two and may open the door while B is dark. Here the second A returns false, leaves the snapshot intact and emits no event.

To diagnose a scene where the door opens visually but still blocks the player, inspect **Unlocked** in the snapshot and the door mesh's collision response in the same frame. A true flag with blocking collision points to the Blueprint presentation wiring. A false flag with two lit indicators points to the indicator wiring. This splits the gameplay rule from the scene response without adding a polling loop.

## Verification

The [portable C++ test](Tests/PortableTransitions.cpp) compiled and ran with Microsoft Visual C++ 2022 in C++17 mode with warnings treated as errors. It exercised every sequence of six A, B and reset inputs from a fresh gate. All **729 sequences and 4,374 transitions** passed. At each step the test compares the change result, both socket flags and the unlocked flag with an independent two-bit reference model.

Run it from this directory in a Visual Studio Developer Command Prompt.

```bat
cl /nologo /std:c++17 /EHsc /W4 /WX Tests\PortableTransitions.cpp /Fe:gate-test.exe
gate-test.exe
```

Or use a C++17 compiler on Linux or macOS.

```sh
c++ -std=c++17 -Wall -Wextra -Werror Tests/PortableTransitions.cpp -o gate-test
./gate-test
```

The [Unreal automation test](Source/EnergyGate/Private/Tests/EnergyGateComponentTests.cpp) exercises the reflected component API, including repeated overlaps, reverse order, reset and an invalid socket value. After building the plugin, run `Automation RunTests EnergyGate.Gameplay.ComponentTransitions` in the editor's Output Log. The Unreal build, integration test and Blueprint scene have not been run in an installed editor for this portfolio. The portable results cover only the shared C++ state rules.

## Engine references

- Epic Games on event dispatchers and binding a door to a gameplay event. [Event Dispatchers and Delegates Quick Start Guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/event-dispatchers-and-delegates-quick-start-guide-in-unreal-engine)
- Epic Games on component updates and tick configuration. [Components in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/components-in-unreal-engine)
