#include "EnergyGateComponent.h"

#if WITH_DEV_AUTOMATION_TESTS
#include "Misc/AutomationTest.h"
#include "UObject/UObjectGlobals.h"

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FEnergyGateComponentTest, "EnergyGate.Gameplay.ComponentTransitions",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FEnergyGateComponentTest::RunTest(const FString& Parameters)
{
    UEnergyGateComponent* Gate = NewObject<UEnergyGateComponent>();
    TestFalse(TEXT("Starts locked"), Gate->GetGateSnapshot().bUnlocked);
    TestFalse(TEXT("Empty reset is ignored"), Gate->ResetGate());
    TestFalse(TEXT("Unknown socket is ignored"), Gate->ChargeSocket(static_cast<EEnergyGateSocket>(255)));
    TestTrue(TEXT("Accepts B first"), Gate->ChargeSocket(EEnergyGateSocket::B));
    const FEnergyGateSnapshot Partial = Gate->GetGateSnapshot();
    TestTrue(TEXT("B alone is charged"), !Partial.bChargedA && Partial.bChargedB);
    TestFalse(TEXT("A single socket keeps the gate locked"), Partial.bUnlocked);
    TestFalse(TEXT("A duplicate B is ignored"), Gate->ChargeSocket(EEnergyGateSocket::B));
    TestTrue(TEXT("Accepts A second"), Gate->ChargeSocket(EEnergyGateSocket::A));
    TestTrue(TEXT("Both distinct sockets unlock the gate"), Gate->GetGateSnapshot().bUnlocked);
    TestTrue(TEXT("A charged gate can reset"), Gate->ResetGate());
    const FEnergyGateSnapshot Cleared = Gate->GetGateSnapshot();
    TestTrue(TEXT("Reset closes the gate and clears both sockets"),
        !Cleared.bChargedA && !Cleared.bChargedB && !Cleared.bUnlocked);
    TestTrue(TEXT("Accepts A first after reset"), Gate->ChargeSocket(EEnergyGateSocket::A));
    TestTrue(TEXT("Accepts B second"), Gate->ChargeSocket(EEnergyGateSocket::B));
    TestTrue(TEXT("Reverse order also unlocks"), Gate->GetGateSnapshot().bUnlocked);
    return true;
}
#endif
