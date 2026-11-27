#include "EnergyGateComponent.h"

UEnergyGateComponent::UEnergyGateComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

bool UEnergyGateComponent::ChargeSocket(EEnergyGateSocket Socket)
{
    switch (Socket)
    {
    case EEnergyGateSocket::A:
        return NotifyIfChanged(State.ChargeA());
    case EEnergyGateSocket::B:
        return NotifyIfChanged(State.ChargeB());
    default:
        return false;
    }
}

bool UEnergyGateComponent::ResetGate()
{
    return NotifyIfChanged(State.Reset());
}

FEnergyGateSnapshot UEnergyGateComponent::GetGateSnapshot() const
{
    FEnergyGateSnapshot Result;
    Result.bChargedA = State.IsChargedA();
    Result.bChargedB = State.IsChargedB();
    Result.bUnlocked = State.IsUnlocked();
    return Result;
}

bool UEnergyGateComponent::NotifyIfChanged(bool bChanged)
{
    if (bChanged)
    {
        OnGateChanged.Broadcast(GetGateSnapshot());
    }
    return bChanged;
}
