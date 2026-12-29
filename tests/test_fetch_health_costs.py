"""Tests for the health cost data script, using inline samples rather than the network."""

from fetch_health_costs import (
    adjust_for_inflation,
    find_nhe_zip_url,
    parse_cpi,
    parse_nhe_per_capita,
)

NHE_SAMPLE = """\
"Table 1
National Health Expenditures",,,
Expenditure Amount,1960 ,1961 ,1962
National Health Expenditures (Amount in Billions), 27.1 , 29.1 , 31.8
National Health Expenditures (Per Capita Amount), 146 , 154 ," 1,099 "
     Health Consumption Expenditures,132 ,138 ,147
"""

CPI_SAMPLE = """\
observation_date,CPIAUCNS
1960-01-01,10.0
1961-01-01,20.0
1962-01-01,
"""


def test_find_nhe_zip_url_picks_the_newest_release() -> None:
    page = """
    <a href="/files/zip/nhe-summary-including-share-gdp-cy-1960-2024.zip">old</a>
    <a href="/files/zip/nhe-summary-including-share-gdp-cy-1960-2025.zip">new</a>
    <a href="/files/zip/nhe-tables.zip">other</a>
    """

    assert find_nhe_zip_url(page).endswith(
        "cms.gov/files/zip/nhe-summary-including-share-gdp-cy-1960-2025.zip"
    )


def test_parse_nhe_per_capita_reads_the_total_row() -> None:
    assert parse_nhe_per_capita(NHE_SAMPLE) == {1960: 146, 1961: 154, 1962: 1099}


def test_parse_cpi_skips_years_without_a_value() -> None:
    assert parse_cpi(CPI_SAMPLE) == {1960: 10.0, 1961: 20.0}


def test_adjust_for_inflation_uses_the_latest_year_dollars() -> None:
    rows = adjust_for_inflation({1960: 100, 1961: 300}, {1960: 10.0, 1961: 20.0})

    assert rows == [
        {"year": 1960, "nominal": 100, "cpi": 10.0, "real": 200, "dollar_year": 1961},
        {"year": 1961, "nominal": 300, "cpi": 20.0, "real": 300, "dollar_year": 1961},
    ]
