from io import BytesIO
import pandas as pd

from backend.mea_analytics import (
    analyze_mea_dataframe,
    get_demo_analysis
)
import csv
import math
from io import StringIO
"""NeuroSynapse OrganoidAI API.

The summary and morphology endpoints return synthetic demo data.
The image endpoint performs preliminary classical image processing.
It does not identify or validate organoids biologically.
"""

from datetime import datetime, timezone
from io import BytesIO
import base64

import cv2
import numpy as np

from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="NeuroSynapse OrganoidAI API",
    version="0.2.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|neurosynapse-organoidai-curatio\.vercel\.app)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".tif", ".tiff"}


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "neurosynapse-demo-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "mode": "synthetic-demo"
    }


@app.get("/api/summary")
def summary():
    return {
        "mode": "synthetic-demo",
        "notice": "Illustrative values, not experimental evidence.",
        "image_samples": 128,
        "mea_recordings": 24,
        "morphology_runs": 86,
        "workflows": 12
    }


@app.get("/api/morphology")
def morphology():
    return {
        "mode": "synthetic-demo",
        "samples": [
            {
                "id": "ORG-DEMO-024",
                "day": "D21",
                "area_px2": 1240,
                "circularity": 0.82,
                "branches": 18,
                "group": "Control"
            },
            {
                "id": "ORG-DEMO-025",
                "day": "D21",
                "area_px2": 1385,
                "circularity": 0.76,
                "branches": 22,
                "group": "Treatment A"
            },
            {
                "id": "ORG-DEMO-026",
                "day": "D24",
                "area_px2": 1198,
                "circularity": 0.88,
                "branches": 15,
                "group": "Control"
            },
            {
                "id": "ORG-DEMO-027",
                "day": "D24",
                "area_px2": 1512,
                "circularity": 0.71,
                "branches": 26,
                "group": "Treatment B"
            }
        ]
    }


@app.post("/api/image/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    polarity: str = Query(default="auto", pattern="^(auto|bright|dark)$")
):
    extension = "." + file.filename.lower().split(".")[-1] if "." in file.filename else ""

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Upload a PNG, JPG, JPEG or TIFF image."
        )

    contents = await file.read(MAX_FILE_SIZE + 1)

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty."
        )

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Maximum image size is 10 MB."
        )

    try:
        image_array = np.frombuffer(contents, dtype=np.uint8)
        image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

        if image is None:
            raise ValueError("Invalid image")

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not read the uploaded image."
        )

    height, width = image.shape[:2]

    if width < 16 or height < 16:
        raise HTTPException(
            status_code=400,
            detail="Image dimensions must be at least 16 x 16 pixels."
        )

    if width * height > 20_000_000:
        raise HTTPException(
            status_code=413,
            detail="Image resolution is too large for this demo."
        )

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    # Automatic Otsu thresholding.
    _, bright_mask = cv2.threshold(
        gray,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )

    if polarity == "bright":
        mask = bright_mask
        selected_polarity = "bright"

    elif polarity == "dark":
        mask = cv2.bitwise_not(bright_mask)
        selected_polarity = "dark"

    else:
        bright_fraction = np.count_nonzero(bright_mask) / bright_mask.size

        # Choose the smaller intensity class as a preliminary foreground.
        if bright_fraction <= 0.5:
            mask = bright_mask
            selected_polarity = "bright"
        else:
            mask = cv2.bitwise_not(bright_mask)
            selected_polarity = "dark"

    # Remove small isolated noise.
    kernel = np.ones((3, 3), np.uint8)

    cleaned = cv2.morphologyEx(
        mask,
        cv2.MORPH_OPEN,
        kernel
    )

    # Find external candidate regions.
    contours, _ = cv2.findContours(
        cleaned,
        cv2.RETR_EXTERNAL,
        cv2.CHAIN_APPROX_SIMPLE
    )

    MIN_AREA = 50

    candidates = [
        contour for contour in contours
        if cv2.contourArea(contour) >= MIN_AREA
    ]

    annotated = image.copy()
    regions = []

    for index, contour in enumerate(candidates, start=1):
        area = float(cv2.contourArea(contour))
        perimeter = float(cv2.arcLength(contour, True))

        circularity = (
            (4 * np.pi * area) / (perimeter ** 2)
            if perimeter > 0 else 0
        )

        x, y, w, h = cv2.boundingRect(contour)

        cv2.drawContours(
            annotated,
            [contour],
            -1,
            (50, 220, 180),
            2
        )

        cv2.putText(
            annotated,
            str(index),
            (x, max(y - 5, 15)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            (50, 220, 180),
            2
        )

        regions.append({
            "region_id": index,
            "area_px2": round(area, 2),
            "perimeter_px": round(perimeter, 2),
            "circularity": round(circularity, 4),
            "bounding_box": {
                "x": x,
                "y": y,
                "width": w,
                "height": h
            }
        })

    success, encoded_image = cv2.imencode(
        ".jpg",
        annotated,
        [cv2.IMWRITE_JPEG_QUALITY, 90]
    )

    if not success:
        raise HTTPException(
            status_code=500,
            detail="Could not encode the processed image."
        )

    image_base64 = base64.b64encode(
        encoded_image.tobytes()
    ).decode("utf-8")

    return {
        "status": "success",
        "mode": "classical-computer-vision-demo",
        "notice": (
            "Preliminary threshold-based regions, not validated "
            "organoid detections or biological measurements."
        ),
        "filename": file.filename,
        "dimensions": {
            "width": width,
            "height": height
        },
        "threshold_method": "Otsu",
        "selected_polarity": selected_polarity,
        "candidate_region_count": len(regions),
        "regions": regions,
        "annotated_image": f"data:image/jpeg;base64,{image_base64}"
    }

# --------------------------------------------------
# MEA ANALYTICS MODULE
# --------------------------------------------------


@app.get("/api/mea/demo")
def mea_demo():
    """Return a synthetic MEA demonstration recording."""

    try:
        return get_demo_analysis()

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"MEA demo generation failed: {str(error)}"
        )


@app.post("/api/mea/analyze")
async def mea_analyze(
    file: UploadFile = File(...),
    threshold_multiplier: float = Query(
        default=3.0,
        ge=1.0,
        le=10.0
    )
):
    """Analyze an uploaded MEA CSV recording."""

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    contents = await file.read(10 * 1024 * 1024 + 1)

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded CSV is empty."
        )

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Maximum CSV size is 10 MB."
        )

    try:
        df = pd.read_csv(BytesIO(contents))

        result = analyze_mea_dataframe(
            df,
            threshold_multiplier=threshold_multiplier
        )

        result["mode"] = "uploaded-csv"
        result["filename"] = file.filename

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not process CSV. Check its format."
        )
