#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "EnergyGateState.h"
#include "EnergyGateComponent.generated.h"

UENUM(BlueprintType)
enum class EEnergyGateSocket : uint8
{
    A,
    B
};

USTRUCT(BlueprintType)
struct ENERGYGATE_API FEnergyGateSnapshot
{
    GENERATED_BODY()

    UPROPERTY(BlueprintReadOnly, Category="Energy Gate")
    bool bChargedA = false;

    UPROPERTY(BlueprintReadOnly, Category="Energy Gate")
    bool bChargedB = false;

    UPROPERTY(BlueprintReadOnly, Category="Energy Gate")
    bool bUnlocked = false;
};

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnEnergyGateChanged, const FEnergyGateSnapshot&, Snapshot);

UCLASS(ClassGroup=(Gameplay), meta=(BlueprintSpawnableComponent))
class ENERGYGATE_API UEnergyGateComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UEnergyGateComponent();

    /** Returns true only when this socket gains charge. */
    UFUNCTION(BlueprintCallable, Category="Energy Gate")
    bool ChargeSocket(EEnergyGateSocket Socket);

    /** Clears both sockets. Returns true if either socket had a charge. */
    UFUNCTION(BlueprintCallable, Category="Energy Gate")
    bool ResetGate();

    UFUNCTION(BlueprintPure, Category="Energy Gate")
    FEnergyGateSnapshot GetGateSnapshot() const;

    /** One notification per real change, with the complete updated state. */
    UPROPERTY(BlueprintAssignable, Category="Energy Gate")
    FOnEnergyGateChanged OnGateChanged;

private:
    bool NotifyIfChanged(bool bChanged);
    FEnergyGateState State;
};
