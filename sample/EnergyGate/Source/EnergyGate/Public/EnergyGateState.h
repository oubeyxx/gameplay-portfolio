#pragma once

// Each socket owns its charge. Door state follows directly from those two facts.
class FEnergyGateState
{
public:
    bool ChargeA() { return Charge(bChargedA); }
    bool ChargeB() { return Charge(bChargedB); }

    bool Reset()
    {
        const bool bHadCharge = bChargedA || bChargedB;
        bChargedA = false;
        bChargedB = false;
        return bHadCharge;
    }

    bool IsChargedA() const { return bChargedA; }
    bool IsChargedB() const { return bChargedB; }
    bool IsUnlocked() const { return bChargedA && bChargedB; }

private:
    static bool Charge(bool& bSocket)
    {
        const bool bChanged = !bSocket;
        bSocket = true;
        return bChanged;
    }

    bool bChargedA = false;
    bool bChargedB = false;
};
