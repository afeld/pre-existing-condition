"""Downloads US health spending per person and inflation data, and saves them as one CSV for the chart."""

import csv
import io
import re
import zipfile
from pathlib import Path
from urllib.parse import urljoin

import httpx

# CMS has no API for this series and puts the year range in the file name, so the script finds the newest link on this page.
NHE_PAGE_URL = "https://www.cms.gov/data-research/statistics-trends-and-reports/national-health-expenditure-data/historical"
# CPI-U, all items, US city average, not seasonally adjusted, averaged by year: https://fred.stlouisfed.org/series/CPIAUCNS
CPI_URL = (
    "https://fred.stlouisfed.org/graph/fredgraph.csv?id=CPIAUCNS&fq=Annual&fas=avg"
)
USER_AGENT = "pre-existing-condition (https://github.com/afeld/pre-existing-condition)"
OUTPUT_PATH = Path(__file__).parent.parent / "data" / "us_health_costs.csv"


def find_nhe_zip_url(page_html: str) -> str:
    """The link to the most recent summary ZIP on the CMS page."""

    links = re.findall(r'href="([^"]*nhe-summary[^"]*-(\d{4})\.zip)"', page_html)
    path, _ = max(links, key=lambda link: int(link[1]))
    return urljoin(NHE_PAGE_URL, path)


def parse_nhe_per_capita(text: str) -> dict[int, int]:
    """Total national health expenditure per person in current dollars, by year."""

    rows = list(csv.reader(io.StringIO(text)))
    years = next(row for row in rows if row and row[0] == "Expenditure Amount")
    amounts = next(
        row
        for row in rows
        if row and row[0] == "National Health Expenditures (Per Capita Amount)"
    )
    return {
        int(year): int(amount.replace(",", ""))
        for year, amount in zip(years[1:], amounts[1:])
        if year.strip()
    }


def parse_cpi(text: str) -> dict[int, float]:
    """The average consumer price index for each complete year."""

    rows = csv.DictReader(io.StringIO(text))
    return {
        int(row["observation_date"][:4]): float(row["CPIAUCNS"])
        for row in rows
        if row["CPIAUCNS"]
    }


def adjust_for_inflation(
    nominal: dict[int, int], cpi: dict[int, float]
) -> list[dict[str, float]]:
    """One row per year, with spending also restated in the latest year's dollars."""

    dollar_year = max(nominal)
    return [
        {
            "year": year,
            "nominal": amount,
            "cpi": cpi[year],
            "real": round(amount * cpi[dollar_year] / cpi[year]),
            "dollar_year": dollar_year,
        }
        for year, amount in sorted(nominal.items())
    ]


def download(client: httpx.Client, url: str) -> bytes:
    response = client.get(url)
    response.raise_for_status()
    return response.content


def read_csv_from_zip(content: bytes) -> str:
    with zipfile.ZipFile(io.BytesIO(content)) as archive:
        name = next(name for name in archive.namelist() if name.endswith(".csv"))
        # The CMS file is Windows-encoded.
        return archive.read(name).decode("cp1252")


def main() -> None:
    with httpx.Client(
        headers={"User-Agent": USER_AGENT}, timeout=60, follow_redirects=True
    ) as client:
        zip_url = find_nhe_zip_url(download(client, NHE_PAGE_URL).decode())
        nhe_text = read_csv_from_zip(download(client, zip_url))
        cpi_text = download(client, CPI_URL).decode()

    rows = adjust_for_inflation(parse_nhe_per_capita(nhe_text), parse_cpi(cpi_text))

    OUTPUT_PATH.parent.mkdir(exist_ok=True)
    with OUTPUT_PATH.open("w", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} years to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
