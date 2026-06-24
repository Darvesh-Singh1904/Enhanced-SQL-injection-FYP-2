import pytest

from app.analysis import (
    ResponseSnapshot,
    calculate_verdict,
    compare_boolean_pair,
    content_similarity,
    length_difference_ratio,
    match_sql_errors,
)


def snapshot(body, status=200):
    return ResponseSnapshot("http://localhost/?id=1", status, body, 10)


def test_similarity_and_length_comparison():
    assert content_similarity("same", "same") == 1.0
    assert length_difference_ratio("a" * 100, "a" * 80) == 0.2


def test_boolean_pair_detects_baseline_aligned_true_response():
    baseline = snapshot("Welcome admin " * 20)
    true_response = snapshot("Welcome admin " * 20)
    false_response = snapshot("No results")
    result = compare_boolean_pair(baseline, true_response, false_response)
    assert result["positive"] is True
    assert result["true_baseline_similarity"] > result["false_baseline_similarity"]


def test_boolean_pair_ignores_equivalent_responses():
    baseline = snapshot("stable page")
    result = compare_boolean_pair(baseline, snapshot("stable page"), snapshot("stable page"))
    assert result["positive"] is False


@pytest.mark.parametrize(
    "message,database",
    [
        ("You have an error in your SQL syntax", "mysql"),
        ("PostgreSQL ERROR: unterminated quoted string at or near", "postgresql"),
        ("SQLite3::Exception: unrecognized token", "sqlite"),
        ("Microsoft ODBC SQL Server: Unclosed quotation mark after the character string", "sql_server"),
        ("ORA-01756: quoted string not properly terminated", "oracle"),
    ],
)
def test_common_database_error_patterns(message, database):
    assert database in {match["database"] for match in match_sql_errors(message)}


def test_all_verdicts():
    assert calculate_verdict(True, True, 20)["result"] == "vulnerable"
    assert calculate_verdict(False, False, 0)["result"] == "not_vulnerable"
    assert calculate_verdict(True, False, 20)["result"] == "inconclusive"
    assert calculate_verdict(False, False, 0, completed_methods=0, failed_methods=2)["result"] == "error"

