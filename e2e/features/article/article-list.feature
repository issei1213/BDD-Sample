Feature: 記事一覧
    Scenario: 記事一覧が表示されること
        Given 記事が存在する
        When ユーザーが記事一覧ページにアクセスする
        Then 記事タイトルが表示されている

