
import numpy as np
import pandas as pd


def generate_demo_mea(
    sampling_rate=1000,
    duration=10,
    channel_count=6,
    seed=42
):
    """
    Generate clearly labelled synthetic MEA-like signals.
    These are simulated waveforms, not biological recordings.
    """

    rng = np.random.default_rng(seed)

    sample_count = int(sampling_rate * duration)
    time = np.arange(sample_count) / sampling_rate

    data = {"time_s": time}

    for channel in range(1, channel_count + 1):

        signal = rng.normal(0, 0.025, sample_count)

        # Add simulated waveform events.
        event_times = np.sort(
            rng.uniform(0.2, duration - 0.2, 35)
        )

        for event_time in event_times:
            center = int(event_time * sampling_rate)

            # A simple biphasic demonstration waveform.
            start = max(0, center - 15)
            end = min(sample_count, center + 25)

            indices = np.arange(start, end)
            relative_time = (indices - center) / sampling_rate

            negative = -0.35 * np.exp(
                -(relative_time ** 2) / (2 * 0.002 ** 2)
            )

            positive = 0.14 * np.exp(
                -((relative_time - 0.005) ** 2)
                / (2 * 0.003 ** 2)
            )

            signal[start:end] += negative + positive

        data[f"channel_{channel}"] = signal

    return pd.DataFrame(data)
