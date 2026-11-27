#include "../Source/EnergyGate/Public/EnergyGateState.h"

#include <cstdio>

int main()
{
    // Enumerate every six-input sequence from a fresh gate. A two-bit reference
    // model also checks whether each call should trigger the Unreal notification.
    constexpr int InputCount = 6;
    constexpr int SequenceCount = 3 * 3 * 3 * 3 * 3 * 3;
    for (int Sequence = 0; Sequence < SequenceCount; ++Sequence)
    {
        FEnergyGateState Gate;
        if (Gate.IsChargedA() || Gate.IsChargedB() || Gate.IsUnlocked())
        {
            std::fputs("A new gate must start empty and locked.\n", stderr);
            return 1;
        }

        int Expected = 0;
        int Inputs = Sequence;
        for (int Step = 0; Step < InputCount; ++Step)
        {
            const int Input = Inputs % 3;
            Inputs /= 3;
            const int Previous = Expected;
            bool Changed;
            switch (Input)
            {
            case 0:
                Changed = Gate.ChargeA();
                Expected |= 1;
                break;
            case 1:
                Changed = Gate.ChargeB();
                Expected |= 2;
                break;
            default:
                Changed = Gate.Reset();
                Expected = 0;
                break;
            }
            if (Changed != (Expected != Previous) ||
                Gate.IsChargedA() != ((Expected & 1) != 0) ||
                Gate.IsChargedB() != ((Expected & 2) != 0) ||
                Gate.IsUnlocked() != (Expected == 3))
            {
                std::fprintf(stderr, "Mismatch in sequence %d at step %d (0=A, 1=B, 2=reset, input=%d).\n",
                    Sequence, Step + 1, Input);
                return 1;
            }
        }
    }
    std::printf("Passed %d six-input sequences and %d transitions.\n", SequenceCount, SequenceCount * InputCount);
    return 0;
}
