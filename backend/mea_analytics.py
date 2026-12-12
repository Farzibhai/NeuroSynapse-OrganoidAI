
import numpy as np
import pandas as pd

from .mea_generator import generate_demo_mea


def analyze_mea_dataframe(df, threshold_multiplier=3.0):

    if "time_s" not in df.columns:
        raise ValueError("CSV must contain a time_s column.")

    if not 1 <= threshold_multiplier <= 10:
        raise ValueError("Threshold multiplier must be between 1 and 10.")

    channel_names = [
        column for column in df.columns
        if column != "time_s"
    ]

    if not channel_names:
        raise ValueError("No electrode channels found.")

    if len(channel_names) > 32:
        raise ValueError("Maximum 32 channels supported.")

    if len(df) < 100:
        raise ValueError("Recording must contain at least 100 samples.")

    if len(df) > 1_000_000:
        raise ValueError("Recording is too large.")

    time = pd.to_numeric(
        df["time_s"], errors="coerce"
    ).to_numpy(dtype=float)

    if not np.all(np.isfinite(time)):
        raise ValueError("Invalid time values.")

    differences = np.diff(time)

    if np.any(differences <= 0):
        raise ValueError("Time values must increase strictly.")

    sampling_rate = 1.0 / float(np.median(differences))

    if not np.isfinite(sampling_rate) or sampling_rate <= 0:
        raise ValueError("Invalid sampling frequency.")

    duration = float(time[-1] - time[0])

    channel_results = []
    event_results = []
    processed = {}

    refractory_samples = max(
        1, int(round(0.002 * sampling_rate))
    )

    for channel_name in channel_names:

        values = pd.to_numeric(
            df[channel_name], errors="coerce"
        ).to_numpy(dtype=float)

        if not np.all(np.isfinite(values)):
            raise ValueError(
                f"Invalid numeric values in {channel_name}."
            )

        baseline = float(np.median(values))
        centered = values - baseline

        mad = float(np.median(np.abs(centered)))

        robust_sigma = 1.4826 * mad

        if robust_sigma < 1e-12:
            robust_sigma = float(np.std(centered))

        threshold = threshold_multiplier * robust_sigma

        # Candidate threshold crossings, not confirmed neuronal spikes.
        above_threshold = np.abs(centered) > threshold

        crossings = np.flatnonzero(
            above_threshold &
            ~np.r_[False, above_threshold[:-1]]
        )

        selected_events = []
        last_event = -refractory_samples

        for index in crossings:
            if index - last_event >= refractory_samples:
                selected_events.append(int(index))
                last_event = int(index)

        rms = float(np.sqrt(np.mean(values ** 2)))

        event_count = len(selected_events)

        channel_results.append({
            "name": channel_name,
            "mean": round(float(np.mean(values)), 6),
            "rms": round(rms, 6),
            "std": round(float(np.std(values)), 6),
            "peak_to_peak": round(
                float(np.ptp(values)), 6
            ),
            "threshold_mv": round(float(threshold), 6),
            "event_count": event_count,
            "event_rate_hz": round(
                event_count / duration, 3
            ) if duration > 0 else 0
        })

        processed[channel_name] = values

        for index in selected_events:
            event_results.append({
                "channel": channel_name,
                "time_s": round(float(time[index]), 6)
            })

    # Downsample chart data to keep frontend responses manageable.
    step = max(1, int(np.ceil(len(time) / 1200)))
    indices = np.arange(0, len(time), step)

    chart_data = []

    for index in indices:
        point = {
            "time_s": round(float(time[index]), 5)
        }

        for channel_name in channel_names:
            point[channel_name] = round(
                float(processed[channel_name][index]), 5
            )

        chart_data.append(point)

    # Keep raster response manageable.
    raster_events = event_results[:5000]

    return {
        "sampling_rate_hz": round(sampling_rate, 3),
        "duration_s": round(duration, 3),
        "sample_count": len(df),
        "channel_count": len(channel_names),
        "voltage_unit": "mV (assumed; verify source metadata)",
        "channels": channel_results,
        "chart_data": chart_data,
        "raster_events": raster_events,
        "notice": (
            "Threshold-crossing analysis only. "
            "Events are not validated neuronal spikes. "
            "Voltage units and sampling metadata must be verified."
        )
    }


def get_demo_analysis():
    df = generate_demo_mea()

    result = analyze_mea_dataframe(df)

    result["mode"] = "synthetic-demo"
    result["filename"] = "synthetic_mea_demo.csv"

    return result
